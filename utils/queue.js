export class UrlQueue {
  constructor() {
    this.queue = [];
    this.seen = new Set();
  }

  isEmpty() {
    return this.queue.length === 0;
  }

  async addBatch(urls) {
    let added = 0;
    for (const url of urls) {
      if (!this.seen.has(url)) {
        this.queue.push(url);
        this.seen.add(url);
        added++;
      }
    }
    return added;
  }

  dequeue() {
    return this.queue.shift();
  }

  clear() {
    this.queue = [];
    this.seen.clear();
  }

  size() {
    return this.queue.length;
  }
}
