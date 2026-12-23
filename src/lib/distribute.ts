import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma";

export async function distributeLead(leadId: string) {
  return prisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT pg_advisory_xact_lock(7348291)::text AS lock`;

      const lead = await tx.lead.findUnique({
        where: { id: leadId },
        include: { service: true },
      });

      if (!lead || lead.status === "ALLOCATED") {
        return { status: "already_processed" };
      }

      const serviceNumber = Number(
        lead.service.name.replace("Service ", "")
      );

      const rules: Record<
        number,
        { mandatory: number[]; candidates: number[] }
      > = {
        1: { mandatory: [1], candidates: [2, 3, 4] },
        2: { mandatory: [5], candidates: [6, 7, 8] },
        3: { mandatory: [1, 4], candidates: [2, 3, 5, 6, 7, 8] },
      };

      const rule = rules[serviceNumber];

      if (!rule) throw new Error("Invalid service");

      const requiredNames = [
        ...rule.mandatory,
        ...rule.candidates,
      ].map((n) => `Provider ${n}`);

      const providers = await tx.provider.findMany({
        where: {
          name: { in: requiredNames },
          providerServices: {
            some: { serviceId: lead.serviceId },
          },
        },
        orderBy: { id: "asc" },
      });

      const monthStart = new Date(
        Date.UTC(
          new Date().getUTCFullYear(),
          new Date().getUTCMonth(),
          1
        )
      );

      for (const provider of providers) {
        await tx.providerMonthlyUsage.upsert({
          where: {
            providerId_monthStart: {
              providerId: provider.id,
              monthStart,
            },
          },
          update: {},
          create: {
            providerId: provider.id,
            monthStart,
            assignedCount: 0,
          },
        });
      }

      const usage = await tx.providerMonthlyUsage.findMany({
        where: {
          providerId: { in: providers.map((p) => p.id) },
          monthStart,
        },
      });

      const available = (provider: (typeof providers)[number]) => {
        const used =
          usage.find((u) => u.providerId === provider.id)
            ?.assignedCount ?? 0;

        return provider.isActive && used < provider.monthlyQuota;
      };

      const selected: typeof providers = [];

      for (const number of rule.mandatory) {
        const matches = providers.filter(
          (p) => p.name === `Provider ${number}`
        );

        if (matches.length !== 1 || !available(matches[0])) {
          const reason =
            matches.length !== 1
              ? `Provider ${number} is missing or has duplicate names.`
              : `Mandatory Provider ${number} is inactive or quota is exhausted.`;

          await tx.lead.update({
            where: { id: leadId },
            data: {
              status: "PENDING",
              allocationReason: reason,
            },
          });

          return { status: "pending", reason };
        }

        selected.push(matches[0]);
      }

      const candidates = rule.candidates
        .map((number) =>
          providers.find((p) => p.name === `Provider ${number}`)
        )
        .filter(
          (p): p is (typeof providers)[number] =>
            !!p && available(p)
        );

      const rotation = await tx.rotationState.upsert({
        where: {
          serviceId_groupKey: {
            serviceId: lead.serviceId,
            groupKey: "optional",
          },
        },
        update: {},
        create: {
          serviceId: lead.serviceId,
          groupKey: "optional",
          nextIndex: 0,
        },
      });

      if (
        rule.candidates.some(
          (number) =>
            providers.filter(
              (p) => p.name === `Provider ${number}`
            ).length > 1
        )
      ) {
        const reason = "Duplicate provider names found in optional providers.";

        await tx.lead.update({
          where: { id: leadId },
          data: { status: "PENDING", allocationReason: reason },
        });

        return { status: "pending", reason };
      }

      const ordered = rule.candidates
        .map((_, index) =>
          rule.candidates[
            (rotation.nextIndex + index) %
              rule.candidates.length
          ]
        )
        .map((number) =>
          candidates.find(
            (p) => p.name === `Provider ${number}`
          )
        )
        .filter(
          (p): p is (typeof providers)[number] => !!p
        );

      const chosen = ordered.slice(0, 3 - selected.length);

      if (chosen.length !== 3 - selected.length) {
        const reason = "Not enough eligible providers have remaining quota.";

        await tx.lead.update({
          where: { id: leadId },
          data: { status: "PENDING", allocationReason: reason },
        });

        return { status: "pending", reason };
      }

      selected.push(...chosen);

      for (const provider of selected) {
        await tx.providerMonthlyUsage.update({
          where: {
            providerId_monthStart: {
              providerId: provider.id,
              monthStart,
            },
          },
          data: { assignedCount: { increment: 1 } },
        });
      }

      for (const provider of selected) {
        const assignment = await tx.leadAssignment.create({
          data: { leadId, providerId: provider.id },
        });

        await tx.notification.create({
          data: {
            assignmentId: assignment.id,
            status: "PENDING",
          },
        });
      }

      await tx.lead.update({
        where: { id: leadId },
        data: {
          status: "ALLOCATED",
          allocationReason: null,
        },
      });

      await tx.rotationState.update({
        where: {
          serviceId_groupKey: {
            serviceId: lead.serviceId,
            groupKey: "optional",
          },
        },
        data: {
          nextIndex:
            (rotation.nextIndex + 1) %
            rule.candidates.length,
        },
      });

      return {
        status: "allocated",
        providers: selected.map((p) => p.name),
      };
    },
    {
      isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      timeout: 15000,
    }
  );
}