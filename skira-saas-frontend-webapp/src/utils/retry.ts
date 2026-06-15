// utils/retry.ts
export async function retryWithDelay<T>(
    fn: () => Promise<T>,
    retries = 3,
    delayMs = 2000
  ): Promise<T> {
    let lastError: unknown;
  
    for (let attempt = 0; attempt < retries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        lastError = error;
        console.warn(
          `⚠️ Attempt ${attempt + 1} failed. Retrying in ${delayMs}ms...`,
          error
        );
        if (attempt < retries - 1) {
          await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
      }
    }
  
    throw lastError ?? new Error("Unknown error in retryWithDelay");
  }
  