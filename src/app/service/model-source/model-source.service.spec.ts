import { vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { ModelSourceService } from './model-source.service';
import { STORAGE_KEYS } from 'src/app/model/storage-keys';

describe('ModelSourceService', () => {
  let service: ModelSourceService;
  const originalUrl = window.location.href;

  beforeEach(() => {
    localStorage.removeItem(STORAGE_KEYS.settingsModelUrl);
    TestBed.configureTestingModule({ providers: [ModelSourceService] });
    service = TestBed.inject(ModelSourceService);
  });

  afterEach(() => {
    localStorage.removeItem(STORAGE_KEYS.settingsModelUrl);
    window.history.replaceState(null, '', originalUrl);
  });

  it('defaults to the GitHub model', () => {
    expect(service.getModelUrl()).toBe(ModelSourceService.DEFAULT_MODEL_URL);
  });

  it('prefers the deployment default over the GitHub model', () => {
    service.setDeploymentDefault('assets/YAML/default/model.yaml');
    expect(service.getModelUrl()).toBe('assets/YAML/default/model.yaml');
  });

  it('prefers the browser setting over the deployment default', () => {
    service.setDeploymentDefault('assets/YAML/default/model.yaml');
    service.setModelUrl('https://example.org/model.yaml');
    expect(service.getModelUrl()).toBe('https://example.org/model.yaml');
  });

  it('removes the browser setting on null or default', () => {
    service.setModelUrl('https://example.org/model.yaml');
    service.setModelUrl(null);
    expect(localStorage.getItem(STORAGE_KEYS.settingsModelUrl)).toBeNull();

    service.setModelUrl('https://example.org/model.yaml');
    service.setModelUrl(ModelSourceService.DEFAULT_MODEL_URL);
    expect(localStorage.getItem(STORAGE_KEYS.settingsModelUrl)).toBeNull();
  });

  it('accepts https and same-origin URLs only', () => {
    expect(service.isAllowedUrl('https://example.org/model.yaml')).toBe(true);
    expect(service.isAllowedUrl('assets/YAML/default/model.yaml')).toBe(true);
    expect(service.isAllowedUrl(window.location.origin + '/model.yaml')).toBe(true);
    expect(service.isAllowedUrl('http://example.org/model.yaml')).toBe(false);
    expect(service.isAllowedUrl('javascript:alert(1)')).toBe(false);
    expect(service.isAllowedUrl('data:text/plain,abc')).toBe(false);
  });

  it('rejects disallowed URLs on save', () => {
    expect(() => service.setModelUrl('http://example.org/model.yaml')).toThrow();
    expect(localStorage.getItem(STORAGE_KEYS.settingsModelUrl)).toBeNull();
  });

  it('ignores a disallowed stored URL', () => {
    localStorage.setItem(STORAGE_KEYS.settingsModelUrl, 'javascript:alert(1)');
    expect(service.getModelUrl()).toBe(ModelSourceService.DEFAULT_MODEL_URL);
  });

  it('saves ?model= only after confirmation, and removes it from the address', () => {
    window.history.replaceState(null, '', '/?model=https://example.org/m.yaml&x=1');
    const confirmFn = vi.fn<(msg: string) => boolean>().mockReturnValue(false);
    expect(service.applyQueryParam(confirmFn)).toBeNull();
    expect(confirmFn).toHaveBeenCalledTimes(1);
    expect(service.getModelUrl()).toBe(ModelSourceService.DEFAULT_MODEL_URL);
    expect(window.location.search).toBe('?x=1');

    window.history.replaceState(null, '', '/?model=https://example.org/m.yaml');
    expect(service.applyQueryParam(() => true)).toBeNull();
    expect(service.getModelUrl()).toBe('https://example.org/m.yaml');
    expect(window.location.search).toBe('');
  });

  it('reports a disallowed ?model= without asking', () => {
    window.history.replaceState(null, '', '/?model=http://example.org/m.yaml');
    const confirmFn = vi.fn<(msg: string) => boolean>();
    expect(service.applyQueryParam(confirmFn)).toContain('ignored');
    expect(confirmFn).not.toHaveBeenCalled();
  });
});
