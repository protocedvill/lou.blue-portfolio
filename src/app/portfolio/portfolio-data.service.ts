import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface PortfolioLink {
  url: string;
  label: string;
  /** Render the link as the case file's primary call-to-action pill. */
  primary?: boolean;
}

/**
 * One rendered block of a description. A <description> may hold <p> and <ul>
 * children; plain text with no children still parses as a single paragraph, so
 * older entries keep working untouched.
 */
export interface PortfolioBlock {
  kind: 'paragraph' | 'list';
  /** Inner markup for a paragraph — inline tags like <strong> survive. */
  html?: string;
  /** Inner markup per <li>, for a list. */
  items?: string[];
}

export interface PortfolioItem {
  title: string;
  description: PortfolioBlock[];
  image: string;
  date: string;
  tags: string[];
  links: PortfolioLink[];
}

@Injectable({ providedIn: 'root' })
export class PortfolioDataService {
  private readonly document = inject(DOCUMENT);

  constructor(private http: HttpClient) {}

  loadItems(): Observable<PortfolioItem[]> {
    return this.http
      .get('/portfolio-content.xml', { responseType: 'text' })
      .pipe(map((xmlText) => this.parseXml(xmlText)));
  }

  private parseDescription(node: Element): PortfolioBlock[] {
    const descNode = node.getElementsByTagName('description')[0];
    if (!descNode) {
      return [];
    }

    const children = Array.from(descNode.children);
    if (!children.length) {
      const text = descNode.textContent?.trim() ?? '';
      return text ? [{ kind: 'paragraph', html: descNode.innerHTML.trim() }] : [];
    }

    const blocks: PortfolioBlock[] = [];
    for (const child of children) {
      const tag = child.tagName.toLowerCase();
      if (tag === 'p') {
        const html = child.innerHTML.trim();
        if (html) {
          blocks.push({ kind: 'paragraph', html });
        }
      } else if (tag === 'ul') {
        const items = Array.from(child.getElementsByTagName('li'))
          .map((li) => li.innerHTML.trim())
          .filter((item) => item.length > 0);
        if (items.length) {
          blocks.push({ kind: 'list', items });
        }
      }
    }
    return blocks;
  }

  private parseXml(xmlText: string): PortfolioItem[] {
    // DOMParser doesn't exist while prerendering, so the file is read by the
    // HTML parser of an inert document, which works there and in the browser.
    // title, image and link mean something else in HTML, hence the prefix.
    const inert = this.document.implementation.createHTMLDocument('');
    inert.body.innerHTML = xmlText.replace(/<(\/?)(title|image|link)>/g, '<$1x-$2>');
    const itemNodes = Array.from(inert.body.getElementsByTagName('item'));

    const getText = (node: Element, tagName: string) => {
      const el = node.getElementsByTagName(tagName)[0];
      return el && el.textContent ? el.textContent.trim() : '';
    };

    return itemNodes.map((node) => {
      const links: PortfolioLink[] = Array.from(node.getElementsByTagName('x-link')).map((linkNode) => ({
        url: getText(linkNode, 'url'),
        label: getText(linkNode, 'label'),
        primary: getText(linkNode, 'primary') === 'true',
      }));

      const tagsNode = node.getElementsByTagName('tags')[0];
      const tags: string[] = tagsNode
        ? Array.from(tagsNode.getElementsByTagName('tag'))
            .map((tagNode) => tagNode.textContent?.trim() ?? '')
            .filter((tag) => tag.length > 0)
        : [];

      return {
        title: getText(node, 'x-title'),
        description: this.parseDescription(node),
        image: getText(node, 'x-image'),
        date: getText(node, 'date'),
        tags,
        links,
      };
    });
  }
}
