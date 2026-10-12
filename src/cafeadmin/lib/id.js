let counter = 0;

/**
 * Short, collision-resistant id with a readable prefix, e.g. "cafe_k1x9a3b".
 * The backend assigns real ids; this only ever runs in mock mode.
 */
export function createId(prefix = "id") {
    counter += 1;
    const time = Date.now().toString(36);
    const seq = counter.toString(36);
    const rand = Math.random().toString(36).slice(2, 6);
    return `${prefix}_${time}${seq}${rand}`;
}
