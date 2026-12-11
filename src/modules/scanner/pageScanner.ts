import { PageScan, ScannedElement, PageElementType, SensitiveCategory } from '../../types';
import { privacyFirewall } from '../privacy/privacyFirewall';

export class PageScanner {
  /**
   * Scans a target DOM node or the entire document and returns structured elements.
   */
  static scanDocument(rootElement?: HTMLElement | null): PageScan {
    const root = rootElement || document.body;
    const title = document.title || 'Synthetic Accessibility Demo';
    const url = window.location.href;

    if (!root) {
      return {
        title,
        url,
        elements: [],
        scannedAt: Date.now(),
        source: 'demo'
      };
    }

    const elements: ScannedElement[] = [];
    let counter = 1;

    // Selector for interactive and content elements
    const selector = [
      'h1', 'h2', 'h3', 'h4', 'h5', 'h6',
      'p',
      'label',
      'input:not([type="hidden"])',
      'select',
      'textarea',
      'button',
      'a[href]',
      '[role="button"]'
    ].join(', ');

    const nodes = root.querySelectorAll<HTMLElement>(selector);

    nodes.forEach(node => {
      // 1. Skip hidden or irrelevant elements
      if (this.isElementHidden(node)) return;

      // Skip elements within the SignBridge Omni UI itself
      if (node.closest('[data-signbridge-ignore="true"]') || node.closest('#signbridge-root')) {
        return;
      }

      const tagName = node.tagName.toLowerCase();
      let type: PageElementType = 'paragraph';
      let label = '';
      let description = '';
      let required = false;
      let disabled = false;
      let sensitive = false;
      let sensitiveCategory: SensitiveCategory = 'none';

      // Classify element type
      if (/^h[1-6]$/.test(tagName)) {
        type = 'heading';
        label = this.cleanText(node.innerText || node.textContent || '');
      } else if (tagName === 'p') {
        type = 'paragraph';
        label = this.cleanText(node.innerText || node.textContent || '');
      } else if (tagName === 'button' || node.getAttribute('role') === 'button') {
        type = 'button';
        label = this.cleanText(node.innerText || node.getAttribute('aria-label') || node.getAttribute('title') || 'Button');
        disabled = (node as HTMLButtonElement).disabled || node.getAttribute('aria-disabled') === 'true';
      } else if (tagName === 'a') {
        type = 'link';
        label = this.cleanText(node.innerText || node.getAttribute('aria-label') || 'Link');
      } else if (tagName === 'select') {
        type = 'select';
        label = this.resolveInputLabel(node as HTMLSelectElement);
        required = (node as HTMLSelectElement).required || node.getAttribute('aria-required') === 'true';
        disabled = (node as HTMLSelectElement).disabled;
      } else if (tagName === 'input') {
        const input = node as HTMLInputElement;
        const inputType = (input.type || 'text').toLowerCase();
        disabled = input.disabled;
        required = input.required || input.getAttribute('aria-required') === 'true';

        if (inputType === 'checkbox') {
          type = 'checkbox';
          label = this.resolveInputLabel(input);
        } else if (inputType === 'radio') {
          type = 'radio';
          label = this.resolveInputLabel(input);
        } else {
          type = 'input';
          label = this.resolveInputLabel(input);
        }

        // Privacy classification
        const classification = privacyFirewall.classifyElement(
          inputType,
          input.name,
          input.id,
          label
        );
        sensitive = classification.sensitive;
        sensitiveCategory = classification.category;

        // Extra description from aria-describedby or title/placeholder
        description = input.getAttribute('placeholder') || input.getAttribute('title') || '';
      }

      // Ignore trivial or empty elements
      if (!label || label.trim().length === 0) return;
      if (label.length > 500) {
        label = label.substring(0, 500) + '...';
      }

      // Assign stable DOM identifier attribute for spotlight overlay
      let elementId = node.getAttribute('data-sb-id');
      if (!elementId) {
        elementId = `sb-elem-${counter++}`;
        node.setAttribute('data-sb-id', elementId);
      }

      // Compute bounding rect
      const rect = node.getBoundingClientRect();

      elements.push({
        id: elementId,
        type,
        label,
        description: description || undefined,
        required,
        disabled,
        sensitive,
        sensitiveCategory,
        tag: tagName,
        selector: `[data-sb-id="${elementId}"]`,
        rect: {
          top: rect.top + window.scrollY,
          left: rect.left + window.scrollX,
          width: rect.width,
          height: rect.height
        }
      });
    });

    return {
      title,
      url,
      elements,
      scannedAt: Date.now(),
      source: 'demo'
    };
  }

  /**
   * Determine if element is visually hidden from accessibility tree.
   */
  private static isElementHidden(el: HTMLElement): boolean {
    if (!el.offsetParent && el.tagName.toLowerCase() !== 'body') return true;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') {
      return true;
    }
    if (el.getAttribute('aria-hidden') === 'true') {
      return true;
    }
    return false;
  }

  /**
   * Resolves associated label for an input element via label tags, aria-label, aria-labelledby, or placeholder.
   */
  private static resolveInputLabel(el: HTMLElement): string {
    // 1. Check aria-label
    const ariaLabel = el.getAttribute('aria-label');
    if (ariaLabel && ariaLabel.trim()) return this.cleanText(ariaLabel);

    // 2. Check aria-labelledby
    const ariaLabelledby = el.getAttribute('aria-labelledby');
    if (ariaLabelledby) {
      const labelElem = document.getElementById(ariaLabelledby);
      if (labelElem && labelElem.textContent) {
        return this.cleanText(labelElem.textContent);
      }
    }

    // 3. Check for matching <label for="...">
    if (el.id) {
      const label = document.querySelector(`label[for="${el.id}"]`);
      if (label && label.textContent) {
        return this.cleanText(label.textContent);
      }
    }

    // 4. Check enclosing <label>
    const parentLabel = el.closest('label');
    if (parentLabel && parentLabel.textContent) {
      return this.cleanText(parentLabel.textContent);
    }

    // 5. Fallback to placeholder or name
    return (
      el.getAttribute('placeholder') ||
      el.getAttribute('name') ||
      el.getAttribute('title') ||
      'Form Field'
    );
  }

  private static cleanText(text: string): string {
    return text.replace(/\s+/g, ' ').trim();
  }
}
