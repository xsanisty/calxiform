/**
 * Test Setup Configuration
 * Setup JSDOM environment for testing
 */

// Mock DOM environment
global.document = {
    querySelector: jest.fn(),
    querySelectorAll: jest.fn(),
    createElement: jest.fn(),
    createTextNode: jest.fn()
};

// Mock jQuery
global.jQuery = global.$ = jest.fn(() => ({
    on: jest.fn(),
    off: jest.fn(),
    find: jest.fn(),
    addClass: jest.fn(),
    removeClass: jest.fn(),
    html: jest.fn(),
    val: jest.fn(),
    data: jest.fn(),
    attr: jest.fn(),
    remove: jest.fn(),
    append: jest.fn(),
    closest: jest.fn()
}));

// Mock dashicons (WordPress icons)
global.dashicons = {};
