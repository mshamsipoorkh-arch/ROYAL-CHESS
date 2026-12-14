/* ROYAL CHESS ACADEMY — independent Stockfish 18 Lite UCI controller.
   Load this file once in the app shell. Create an instance only when Academy needs it. */
(() => {
  'use strict';

  class AcademyStockfish {
    constructor(options = {}) {
      if (typeof Worker === 'undefined') throw new Error('مرورگر از Web Worker پشتیبانی نمی‌کند.');
      this.options = options;
      this.worker = new Worker(new URL('./academy/engine/academy-stockfish-loader.js', document.baseURI), { type: 'classic' });
      this.disposed = false;
      this.pending = null;
      this.readyState = false;
      this.readyPromise = new Promise((resolve, reject) => {
        this.resolveReady = resolve;
        this.rejectReady = reject;
      });
      this.timeoutMs = Number.isFinite(options.timeoutMs) ? Math.max(3000, options.timeoutMs) : 20000;
      this.worker.onmessage = event => this.handleMessage(String(event.data || '').trim());
      this.worker.onerror = event => this.fail(new Error(event.message || 'خطای اجرای موتور آموزشی'));
      this.worker.onmessageerror = () => this.fail(new Error('پاسخ موتور آموزشی قابل خواندن نیست.'));
      this.worker.postMessage('uci');
    }

    handleMessage(line) {
      if (line === 'uciok') {
        this.worker.postMessage('setoption name Threads value 1');
        this.worker.postMessage('setoption name Hash value 16');
        this.worker.postMessage('setoption name MultiPV value 1');
        this.worker.postMessage('isready');
        return;
      }
      if (line === 'readyok') {
        this.readyState = true;
        this.resolveReady(this);
        if (typeof this.options.onReady === 'function') this.options.onReady();
        return;
      }
      if (line.startsWith('info ')) {
        const info = this.parseInfo(line);
        if (this.pending && typeof this.pending.onInfo === 'function') this.pending.onInfo(info);
        if (typeof this.options.onInfo === 'function') this.options.onInfo(info);
        return;
      }
      if (line.startsWith('bestmove ')) {
        if (!this.pending) return;
        const pending = this.pending;
        this.pending = null;
        clearTimeout(pending.timer);
        const parts = line.split(/\\s+/);
        pending.resolve({
          bestmove: parts[1] && parts[1] !== '(none)' ? parts[1] : null,
          ponder: parts[3] || null,
          cancelled: pending.cancelled === true,
          info: pending.lastInfo || null
        });
      }
    }

    parseInfo(line) {
      const depth = line.match(/\\bdepth (\\d+)/);
      const cp = line.match(/\\bscore cp (-?\\d+)/);
      const mate = line.match(/\\bscore mate (-?\\d+)/);
      const pv = line.match(/\\bpv (.*)$/);
      const info = {};
      if (depth) info.depth = Number(depth[1]);
      if (cp) info.scoreCp = Number(cp[1]);
      if (mate) info.scoreMate = Number(mate[1]);
      if (pv) info.pv = pv[1].trim().split(/\\s+/);
      if (this.pending) this.pending.lastInfo = info;
      return info;
    }

    fail(error) {
      if (this.pending) {
        clearTimeout(this.pending.timer);
        this.pending.reject(error);
        this.pending = null;
      }
      if (!this.readyState) this.rejectReady(error);
      if (typeof this.options.onError === 'function') this.options.onError(error);
    }

    async ready() {
      if (this.disposed) throw new Error('موتور آکادمی بسته شده است.');
      return this.readyPromise;
    }

    async setSkill(level) {
      await this.ready();
      const value = Math.max(0, Math.min(20, Math.round(Number(level) || 0)));
      this.worker.postMessage('setoption name Skill Level value ' + value);
      return value;
    }

    async newGame() {
      await this.ready();
      if (this.pending) await this.stop();
      this.worker.postMessage('ucinewgame');
      this.worker.postMessage('isready');
    }

    async search(fen, options = {}) {
      if (typeof fen !== 'string' || fen.trim().split(/\\s+/).length !== 6) {
        throw new TypeError('موقعیت شطرنج باید FEN معتبر شش‌بخشی باشد.');
      }
      await this.ready();
      if (this.pending) throw new Error('موتور آکادمی هنوز در حال تحلیل موقعیت قبلی است.');
      const depth = Math.max(1, Math.min(30, Math.round(Number(options.depth) || 10)));
      const moveTime = Math.max(50, Math.min(10000, Math.round(Number(options.moveTime) || 0)));
      return new Promise((resolve, reject) => {
        const pending = { resolve, reject, onInfo: options.onInfo, lastInfo: null, cancelled: false, timer: null };
        pending.timer = setTimeout(() => {
          if (this.pending !== pending) return;
          this.pending = null;
          this.worker.postMessage('stop');
          reject(new Error('زمان تحلیل موتور آکادمی به پایان رسید.'));
        }, this.timeoutMs);
        this.pending = pending;
        this.worker.postMessage('position fen ' + fen.trim());
        this.worker.postMessage(moveTime ? 'go movetime ' + moveTime : 'go depth ' + depth);
      });
    }

    async stop() {
      if (!this.pending) return null;
      const pending = this.pending;
      pending.cancelled = true;
      this.worker.postMessage('stop');
      return new Promise(resolve => {
        const originalResolve = pending.resolve;
        pending.resolve = result => {
          originalResolve(result);
          resolve(result);
        };
        const originalReject = pending.reject;
        pending.reject = error => {
          originalReject(error);
          resolve(null);
        };
      });
    }

    async dispose() {
      if (this.disposed) return;
      if (this.pending) await this.stop();
      this.disposed = true;
      this.worker.terminate();
    }
  }

  window.RoyalAcademyEngine = Object.freeze({
    version: 'Stockfish 18.0.8 Lite Single',
    create: options => new AcademyStockfish(options),
    AcademyStockfish
  });
})();
