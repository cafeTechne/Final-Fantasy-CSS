export type FFTheme = 'ff1' | 'ff4' | 'ff6' | 'ff7' | 'ff8' | 'ff9' | 'ff13' | 'ff15';

export interface SetThemeOptions {
  target?: Element | string;
  variant?: 'blue' | string;
  syncBody?: boolean;
  persist?: boolean;
}

export interface WindowColors {
  tl?: string;
  tr?: string;
  bl?: string;
  br?: string;
}

export interface ToastOptions {
  title?: string;
  timeout?: number;
  variant?: 'info' | 'success' | 'warning' | 'danger';
}

export interface FinalFantasyCSSApi {
  readonly version: string;
  readonly THEMES: readonly FFTheme[];
  setTheme(theme: FFTheme | `theme-${FFTheme}`, options?: SetThemeOptions): FFTheme | null;
  getTheme(target?: Element): FFTheme | null;
  setWindowColors(colors: WindowColors, target?: HTMLElement): void;
  showModal(modalOrId: string | HTMLDialogElement, triggerEl?: Element | null): boolean;
  hideModal(modalOrId: string | HTMLDialogElement): boolean;
  openDropdown(dropdownOrId: string | Element): boolean;
  closeDropdown(dropdownOrId: string | Element): boolean;
  toggleDropdown(dropdownOrId: string | Element): boolean;
  closeAllDropdowns(): void;
  openPopover(popoverEl: HTMLElement, triggerEl?: Element | null): boolean;
  closePopover(popoverEl: HTMLElement, triggerEl?: Element | null): boolean;
  togglePopover(popoverEl: HTMLElement, triggerEl?: Element | null): boolean;
  toggleNavbar(navbar: Element, toggleEl?: Element | null): boolean;
  closeAllNavbars(): void;
  showToast(message: string, options?: ToastOptions | number): HTMLDivElement | null;
  activateTab(tab: HTMLElement, focusTab?: boolean): boolean;
  setATB(target: string | HTMLElement, percent: number): void;
  init(): void;
}

export type FFSoundName = 'move' | 'confirm' | 'cancel' | 'error' | 'save';

export interface FinalFantasySFXApi {
  isEnabled(): boolean;
  enable(): boolean;
  disable(): boolean;
  toggle(): boolean;
  setVolume(volume: number): number;
  play(sound?: FFSoundName): boolean;
  attachAutoBindings(): void;
}

export const version: string;
export const THEMES: readonly FFTheme[];
export const setTheme: FinalFantasyCSSApi['setTheme'];
export const getTheme: FinalFantasyCSSApi['getTheme'];
export const setWindowColors: FinalFantasyCSSApi['setWindowColors'];
export const showModal: FinalFantasyCSSApi['showModal'];
export const hideModal: FinalFantasyCSSApi['hideModal'];
export const openDropdown: FinalFantasyCSSApi['openDropdown'];
export const closeDropdown: FinalFantasyCSSApi['closeDropdown'];
export const toggleDropdown: FinalFantasyCSSApi['toggleDropdown'];
export const closeAllDropdowns: FinalFantasyCSSApi['closeAllDropdowns'];
export const openPopover: FinalFantasyCSSApi['openPopover'];
export const closePopover: FinalFantasyCSSApi['closePopover'];
export const togglePopover: FinalFantasyCSSApi['togglePopover'];
export const toggleNavbar: FinalFantasyCSSApi['toggleNavbar'];
export const closeAllNavbars: FinalFantasyCSSApi['closeAllNavbars'];
export const showToast: FinalFantasyCSSApi['showToast'];
export const activateTab: FinalFantasyCSSApi['activateTab'];
export const setATB: FinalFantasyCSSApi['setATB'];
export const init: FinalFantasyCSSApi['init'];

declare const FinalFantasyCSS: FinalFantasyCSSApi;
export default FinalFantasyCSS;

declare global {
  interface Window {
    FinalFantasyCSS?: FinalFantasyCSSApi;
    FinalFantasySFX?: FinalFantasySFXApi;
  }
}
