/**
 * Test Setup Configuration
 * Setup JSDOM environment for testing
 */

import { jest } from '@jest/globals';

// Mock DOM environment - use real JSDOM since we're using jest-environment-jsdom
// Just add any custom globals or mocks here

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
