import { Injectable } from '@angular/core';
import { STORAGE_KEYS } from 'src/app/model/storage-keys';

/**
 * Decides where the DSOMM model (model.yaml) is fetched from at startup.
 *
 * Resolution order:
 * 1. the URL saved in this browser (Settings, or a confirmed `?model=<url>` link)
 * 2. the deployment default: `modelUrl` in meta.yaml
 * 3. DEFAULT_MODEL_URL, the latest model published on GitHub
 *
 * BUNDLED_MODEL_PATH is the same-origin copy used when the URL is unreachable.
 */
@Injectable({ providedIn: 'root' })
export class ModelSourceService {
  public static readonly DEFAULT_MODEL_URL =
    'https://raw.githubusercontent.com/devsecopsmaturitymodel/DevSecOps-MaturityModel-data/main/generated/model.yaml';
  public static readonly BUNDLED_MODEL_PATH = 'assets/YAML/default/model.yaml';
  public static readonly QUERY_PARAM = 'model';

  private readonly storageKey = STORAGE_KEYS.settingsModelUrl;
  private deploymentDefault: string | null = null;

  /**
   * Set the default of this deployment (meta.yaml `modelUrl`), already resolved
   * to an absolute URL or a path relative to the application root.
   * Invalid values are ignored.
   */
  public setDeploymentDefault(url: string | null): void {
    this.deploymentDefault = url && this.isAllowedUrl(url) ? url : null;
  }

  public getDefaultModelUrl(): string {
    return this.deploymentDefault || ModelSourceService.DEFAULT_MODEL_URL;
  }

  public getBundledModelPath(): string {
    return ModelSourceService.BUNDLED_MODEL_PATH;
  }

  public getStoredModelUrl(): string | null {
    const stored = localStorage.getItem(this.storageKey);
    return stored && this.isAllowedUrl(stored) ? stored : null;
  }

  public getModelUrl(): string {
    return this.getStoredModelUrl() || this.getDefaultModelUrl();
  }

  /**
   * Save a model URL for this browser. `null`, an empty string or the default
   * remove the browser setting.
   * @throws Error if the URL is neither https nor same-origin
   */
  public setModelUrl(url: string | null): void {
    const trimmed = url?.trim() || '';
    if (!trimmed || trimmed === this.getDefaultModelUrl()) {
      localStorage.removeItem(this.storageKey);
      return;
    }
    if (!this.isAllowedUrl(trimmed)) {
      throw new Error(`Only https:// URLs or same-origin paths are allowed: '${trimmed}'`);
    }
    localStorage.setItem(this.storageKey, trimmed);
  }

  /**
   * Accept https URLs on any host, and any URL on the current origin (including relative paths).
   */
  public isAllowedUrl(url: string): boolean {
    let parsed: URL;
    try {
      parsed = new URL(url, window.location.href);
    } catch {
      return false;
    }
    if (parsed.origin === window.location.origin) return true;
    return parsed.protocol === 'https:';
  }

  /**
   * Handle `?model=<url>` once at startup.
   *
   * The model text is rendered as HTML, so a URL received through a link is
   * saved only after the user confirms. The parameter is then removed from the
   * address bar to avoid asking again on reload.
   *
   * @returns an error message to show, or null
   */
  public applyQueryParam(
    confirmFn: (msg: string) => boolean = msg => window.confirm(msg)
  ): string | null {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get(ModelSourceService.QUERY_PARAM)?.trim();
    if (!requested) return null;

    params.delete(ModelSourceService.QUERY_PARAM);
    const query = params.toString();
    const cleanUrl = window.location.pathname + (query ? '?' + query : '') + window.location.hash;
    window.history.replaceState(window.history.state, '', cleanUrl);

    if (requested === this.getModelUrl()) return null;
    if (!this.isAllowedUrl(requested)) {
      return (
        `The model URL '${requested}' was ignored: ` +
        'only https:// URLs or same-origin paths are allowed.'
      );
    }
    const question =
      `This link asks to load the DSOMM model from:\n\n${requested}\n\n` +
      'Only accept models from sources you trust. Use this model from now on?';
    if (confirmFn(question)) {
      this.setModelUrl(requested);
    }
    return null;
  }
}
