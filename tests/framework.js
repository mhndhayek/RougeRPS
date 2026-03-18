/**
 * Minimal test framework for browser-based unit tests.
 */
const results = {
  total: 0,
  passed: 0,
  failed: 0,
  suites: [],
};

let currentSuite = null;

export function describe(name, fn) {
  currentSuite = { name, tests: [], passed: 0, failed: 0 };
  results.suites.push(currentSuite);
  fn();
  currentSuite = null;
}

export function it(name, fn) {
  results.total++;
  const test = { name, passed: false, error: null };

  try {
    fn();
    test.passed = true;
    results.passed++;
    if (currentSuite) currentSuite.passed++;
  } catch (err) {
    test.error = err.message || String(err);
    results.failed++;
    if (currentSuite) currentSuite.failed++;
  }

  if (currentSuite) currentSuite.tests.push(test);
}

export function expect(actual) {
  return {
    toBe(expected) {
      if (actual !== expected) {
        throw new Error(`Expected ${JSON.stringify(expected)} but got ${JSON.stringify(actual)}`);
      }
    },
    toEqual(expected) {
      const a = JSON.stringify(actual);
      const b = JSON.stringify(expected);
      if (a !== b) {
        throw new Error(`Expected ${b} but got ${a}`);
      }
    },
    toBeGreaterThan(expected) {
      if (!(actual > expected)) {
        throw new Error(`Expected ${actual} to be greater than ${expected}`);
      }
    },
    toBeGreaterThanOrEqual(expected) {
      if (!(actual >= expected)) {
        throw new Error(`Expected ${actual} to be >= ${expected}`);
      }
    },
    toBeLessThan(expected) {
      if (!(actual < expected)) {
        throw new Error(`Expected ${actual} to be less than ${expected}`);
      }
    },
    toBeLessThanOrEqual(expected) {
      if (!(actual <= expected)) {
        throw new Error(`Expected ${actual} to be <= ${expected}`);
      }
    },
    toBeTruthy() {
      if (!actual) {
        throw new Error(`Expected ${JSON.stringify(actual)} to be truthy`);
      }
    },
    toBeFalsy() {
      if (actual) {
        throw new Error(`Expected ${JSON.stringify(actual)} to be falsy`);
      }
    },
    toContain(item) {
      if (Array.isArray(actual)) {
        if (!actual.includes(item)) {
          throw new Error(`Expected array to contain ${JSON.stringify(item)}`);
        }
      } else if (typeof actual === 'string') {
        if (!actual.includes(item)) {
          throw new Error(`Expected string to contain "${item}"`);
        }
      }
    },
    toHaveLength(len) {
      if (actual.length !== len) {
        throw new Error(`Expected length ${len} but got ${actual.length}`);
      }
    },
    toBeInstanceOf(cls) {
      if (!(actual instanceof cls)) {
        throw new Error(`Expected instance of ${cls.name}`);
      }
    },
    toBeNull() {
      if (actual !== null) {
        throw new Error(`Expected null but got ${JSON.stringify(actual)}`);
      }
    },
    not: {
      toBe(expected) {
        if (actual === expected) {
          throw new Error(`Expected value to not be ${JSON.stringify(expected)}`);
        }
      },
      toBeNull() {
        if (actual === null) {
          throw new Error('Expected value to not be null');
        }
      },
      toContain(item) {
        if (Array.isArray(actual) && actual.includes(item)) {
          throw new Error(`Expected array to not contain ${JSON.stringify(item)}`);
        }
      },
    },
  };
}

export function renderResults() {
  const container = document.getElementById('test-results');
  if (!container) return;

  let html = `<h2>Tests: ${results.passed}/${results.total} passed`;
  if (results.failed > 0) html += ` <span class="fail">(${results.failed} failed)</span>`;
  html += '</h2>';

  for (const suite of results.suites) {
    const status = suite.failed === 0 ? 'pass' : 'fail';
    html += `<div class="suite ${status}">`;
    html += `<h3>${status === 'pass' ? '✅' : '❌'} ${suite.name} (${suite.passed}/${suite.tests.length})</h3>`;

    for (const test of suite.tests) {
      if (test.passed) {
        html += `<div class="test pass">✓ ${test.name}</div>`;
      } else {
        html += `<div class="test fail">✗ ${test.name}<br><span class="error">${test.error}</span></div>`;
      }
    }
    html += '</div>';
  }

  container.innerHTML = html;
  return results;
}

export function getResults() {
  return results;
}
