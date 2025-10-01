// Enterprise Performance Optimization and Caching Utilities
import { auditService } from '../services/auditService';

// Memory cache for frequently accessed data
class MemoryCache {
  constructor(maxSize = 100, defaultTTL = 5 * 60 * 1000) {
    this.cache = new Map();
    this.timers = new Map();
    this.maxSize = maxSize;
    this.defaultTTL = defaultTTL;
    this.hits = 0;
    this.misses = 0;
  }

  set(key, value, ttl = this.defaultTTL) {
    // Clear existing timer
    if (this.timers.has(key)) {
      clearTimeout(this.timers.get(key));
    }

    // Remove oldest entries if cache is full
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      const firstKey = this.cache.keys().next().value;
      this.delete(firstKey);
    }

    // Set value
    this.cache.set(key, {
      value,
      timestamp: Date.now(),
      ttl
    });

    // Set expiration timer
    const timer = setTimeout(() => {
      this.delete(key);
    }, ttl);

    this.timers.set(key, timer);
  }

  get(key) {
    const item = this.cache.get(key);

    if (!item) {
      this.misses++;
      return null;
    }

    // Check if expired
    if (Date.now() - item.timestamp > item.ttl) {
      this.delete(key);
      this.misses++;
      return null;
    }

    this.hits++;
    return item.value;
  }

  delete(key) {
    if (this.timers.has(key)) {
      clearTimeout(this.timers.get(key));
      this.timers.delete(key);
    }
    return this.cache.delete(key);
  }

  clear() {
    this.timers.forEach(timer => clearTimeout(timer));
    this.timers.clear();
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  size() {
    return this.cache.size;
  }

  getStats() {
    const total = this.hits + this.misses;
    return {
      size: this.cache.size,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? (this.hits / total * 100).toFixed(2) : 0
    };
  }
}

// Browser storage cache with compression
class StorageCache {
  constructor(storage = localStorage, prefix = 'kleeoh_cache_') {
    this.storage = storage;
    this.prefix = prefix;
  }

  async set(key, value, ttl = 30 * 60 * 1000) {
    try {
      const item = {
        value,
        timestamp: Date.now(),
        ttl
      };

      const compressed = await this.compress(JSON.stringify(item));
      this.storage.setItem(this.prefix + key, compressed);
    } catch (error) {
      console.warn('Storage cache set failed:', error);
    }
  }

  async get(key) {
    try {
      const compressed = this.storage.getItem(this.prefix + key);
      if (!compressed) return null;

      const decompressed = await this.decompress(compressed);
      const item = JSON.parse(decompressed);

      // Check if expired
      if (Date.now() - item.timestamp > item.ttl) {
        this.delete(key);
        return null;
      }

      return item.value;
    } catch (error) {
      console.warn('Storage cache get failed:', error);
      this.delete(key);
      return null;
    }
  }

  delete(key) {
    this.storage.removeItem(this.prefix + key);
  }

  clear() {
    const keys = Object.keys(this.storage);
    keys.forEach(key => {
      if (key.startsWith(this.prefix)) {
        this.storage.removeItem(key);
      }
    });
  }

  async compress(data) {
    // Simple compression using browser APIs
    if ('CompressionStream' in window) {
      const stream = new CompressionStream('gzip');
      const writer = stream.writable.getWriter();
      const reader = stream.readable.getReader();

      writer.write(new TextEncoder().encode(data));
      writer.close();

      const chunks = [];
      let done = false;

      while (!done) {
        const { value, done: readerDone } = await reader.read();
        done = readerDone;
        if (value) chunks.push(value);
      }

      const compressed = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
      let offset = 0;
      chunks.forEach(chunk => {
        compressed.set(chunk, offset);
        offset += chunk.length;
      });

      return btoa(String.fromCharCode(...compressed));
    }

    // Fallback: no compression
    return btoa(data);
  }

  async decompress(compressedData) {
    try {
      if ('DecompressionStream' in window) {
        const compressed = new Uint8Array(
          atob(compressedData).split('').map(char => char.charCodeAt(0))
        );

        const stream = new DecompressionStream('gzip');
        const writer = stream.writable.getWriter();
        const reader = stream.readable.getReader();

        writer.write(compressed);
        writer.close();

        const chunks = [];
        let done = false;

        while (!done) {
          const { value, done: readerDone } = await reader.read();
          done = readerDone;
          if (value) chunks.push(value);
        }

        const decompressed = new Uint8Array(chunks.reduce((acc, chunk) => acc + chunk.length, 0));
        let offset = 0;
        chunks.forEach(chunk => {
          decompressed.set(chunk, offset);
          offset += chunk.length;
        });

        return new TextDecoder().decode(decompressed);
      }

      // Fallback: no decompression
      return atob(compressedData);
    } catch (error) {
      // If decompression fails, try without decompression (backward compatibility)
      return atob(compressedData);
    }
  }
}

// Performance monitoring
class PerformanceMonitor {
  constructor() {
    this.metrics = new Map();
    this.thresholds = {
      api_response: 2000, // ms
      page_load: 3000, // ms
      render_time: 100, // ms
      memory_usage: 100 * 1024 * 1024 // 100MB
    };
  }

  startTimer(name) {
    this.metrics.set(name, {
      startTime: performance.now(),
      startMemory: this.getMemoryUsage()
    });
  }

  endTimer(name) {
    const metric = this.metrics.get(name);
    if (!metric) return null;

    const endTime = performance.now();
    const endMemory = this.getMemoryUsage();

    const result = {
      duration: endTime - metric.startTime,
      memoryDelta: endMemory - metric.startMemory,
      timestamp: new Date().toISOString()
    };

    this.metrics.delete(name);

    // Check thresholds and log if exceeded
    if (this.thresholds[name] && result.duration > this.thresholds[name]) {
      auditService.logPerformanceMetric(name, result.duration, {
        threshold: this.thresholds[name],
        exceedsThreshold: true,
        memoryDelta: result.memoryDelta
      });
    }

    return result;
  }

  measureAsync(name, asyncFn) {
    return async (...args) => {
      this.startTimer(name);
      try {
        const result = await asyncFn(...args);
        const timing = this.endTimer(name);
        return { result, timing };
      } catch (error) {
        this.endTimer(name);
        throw error;
      }
    };
  }

  measureSync(name, syncFn) {
    return (...args) => {
      this.startTimer(name);
      try {
        const result = syncFn(...args);
        const timing = this.endTimer(name);
        return { result, timing };
      } catch (error) {
        this.endTimer(name);
        throw error;
      }
    };
  }

  getMemoryUsage() {
    if ('memory' in performance) {
      return performance.memory.usedJSHeapSize;
    }
    return 0;
  }

  getNetworkInfo() {
    if ('connection' in navigator) {
      return {
        effectiveType: navigator.connection.effectiveType,
        downlink: navigator.connection.downlink,
        rtt: navigator.connection.rtt,
        saveData: navigator.connection.saveData
      };
    }
    return null;
  }

  reportVitals() {
    // Core Web Vitals
    if ('web-vitals' in window) {
      import('web-vitals').then(({ getCLS, getFID, getFCP, getLCP, getTTFB }) => {
        getCLS(metric => this.reportMetric('CLS', metric.value));
        getFID(metric => this.reportMetric('FID', metric.value));
        getFCP(metric => this.reportMetric('FCP', metric.value));
        getLCP(metric => this.reportMetric('LCP', metric.value));
        getTTFB(metric => this.reportMetric('TTFB', metric.value));
      });
    }
  }

  reportMetric(name, value) {
    auditService.logPerformanceMetric(name, value, {
      unit: name === 'CLS' ? 'score' : 'ms',
      timestamp: new Date().toISOString()
    });
  }
}

// Resource preloader
class ResourcePreloader {
  constructor() {
    this.preloadedResources = new Set();
    this.preloadPromises = new Map();
  }

  preloadImage(src) {
    if (this.preloadedResources.has(src)) {
      return Promise.resolve();
    }

    if (this.preloadPromises.has(src)) {
      return this.preloadPromises.get(src);
    }

    const promise = new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        this.preloadedResources.add(src);
        resolve();
      };
      img.onerror = reject;
      img.src = src;
    });

    this.preloadPromises.set(src, promise);
    return promise;
  }

  preloadScript(src) {
    if (this.preloadedResources.has(src)) {
      return Promise.resolve();
    }

    if (this.preloadPromises.has(src)) {
      return this.preloadPromises.get(src);
    }

    const promise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.onload = () => {
        this.preloadedResources.add(src);
        resolve();
      };
      script.onerror = reject;
      script.src = src;
      document.head.appendChild(script);
    });

    this.preloadPromises.set(src, promise);
    return promise;
  }

  preloadCSS(href) {
    if (this.preloadedResources.has(href)) {
      return Promise.resolve();
    }

    if (this.preloadPromises.has(href)) {
      return this.preloadPromises.get(href);
    }

    const promise = new Promise((resolve, reject) => {
      const link = document.createElement('link');
      link.rel = 'stylesheet';
      link.onload = () => {
        this.preloadedResources.add(href);
        resolve();
      };
      link.onerror = reject;
      link.href = href;
      document.head.appendChild(link);
    });

    this.preloadPromises.set(href, promise);
    return promise;
  }
}

// Debounce and throttle utilities
export const debounce = (func, wait, immediate = false) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      timeout = null;
      if (!immediate) func(...args);
    };
    const callNow = immediate && !timeout;
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
    if (callNow) func(...args);
  };
};

export const throttle = (func, limit) => {
  let inThrottle;
  return function executedFunction(...args) {
    if (!inThrottle) {
      func.apply(this, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Lazy loading utilities
export const createIntersectionObserver = (callback, options = {}) => {
  const defaultOptions = {
    root: null,
    rootMargin: '50px',
    threshold: 0.1
  };

  return new IntersectionObserver(callback, { ...defaultOptions, ...options });
};

// Component performance wrapper
export const withPerformanceMonitoring = (Component, componentName) => {
  return React.memo(function PerformanceMonitoredComponent(props) {
    const renderStart = React.useRef();
    const performanceMonitor = React.useRef(new PerformanceMonitor());

    React.useLayoutEffect(() => {
      renderStart.current = performance.now();
    });

    React.useEffect(() => {
      if (renderStart.current) {
        const renderTime = performance.now() - renderStart.current;
        performanceMonitor.current.reportMetric(`${componentName}_render`, renderTime);
      }
    });

    return React.createElement(Component, props);
  });
};

// Create singleton instances
export const memoryCache = new MemoryCache();
export const storageCache = new StorageCache();
export const performanceMonitor = new PerformanceMonitor();
export const resourcePreloader = new ResourcePreloader();

// Initialize performance monitoring
export const initializePerformanceMonitoring = () => {
  performanceMonitor.reportVitals();

  // Monitor long tasks
  if ('PerformanceObserver' in window) {
    const longTaskObserver = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.duration > 50) { // Tasks longer than 50ms
          auditService.logPerformanceMetric('long_task', entry.duration, {
            name: entry.name,
            startTime: entry.startTime
          });
        }
      });
    });

    try {
      longTaskObserver.observe({ entryTypes: ['longtask'] });
    } catch (error) {
      console.warn('Long task monitoring not supported');
    }
  }
};

export default {
  memoryCache,
  storageCache,
  performanceMonitor,
  resourcePreloader,
  debounce,
  throttle,
  createIntersectionObserver,
  withPerformanceMonitoring,
  initializePerformanceMonitoring
};