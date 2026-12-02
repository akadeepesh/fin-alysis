import { describe, expect, it } from 'vitest';
import { withProviderSlot } from '@/lib/fundamentals';

describe('withProviderSlot', () => {
  it('never runs more than two provider requests at once, and runs them all', async () => {
    let inFlight = 0;
    let peak = 0;
    let completed = 0;

    const task = async () => {
      inFlight += 1;
      peak = Math.max(peak, inFlight);
      await new Promise((resolve) => setTimeout(resolve, 400));
      inFlight -= 1;
      completed += 1;
    };

    await Promise.all(Array.from({ length: 5 }, () => withProviderSlot(task)));

    expect(peak).toBe(2);
    expect(completed).toBe(5);
  }, 15_000);

  it('releases the slot when a task throws', async () => {
    await expect(withProviderSlot(async () => { throw new Error('boom'); })).rejects.toThrow('boom');
    await expect(withProviderSlot(async () => 'ok')).resolves.toBe('ok');
  });
});
