type PrismaConnectionLifecycle = {
  $disconnect: () => Promise<void>;
  $connect: () => Promise<void>;
};

export async function retryOnPrismaDisconnect<T>(
  prisma: PrismaConnectionLifecycle,
  operation: () => Promise<T>
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    const code = (error as { code?: string })?.code;
    // P1017: connection closed by the server. P1001: server unreachable, so the operation never ran and a retry cannot duplicate a write.
    if (code !== 'P1017' && code !== 'P1001') throw error;

    await prisma.$disconnect().catch(() => undefined);
    if (code === 'P1001') await new Promise((resolve) => setTimeout(resolve, 1500));
    await prisma.$connect();
    return operation();
  }
}