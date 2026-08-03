import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';

export interface PortfolioLink {
  url: string;
  label: string;
}

export interface PortfolioItem {
  title: string;
  description: string;
  image: string;
  date: string;
  tags: string[];
  links: PortfolioLink[];
}

@Injectable({ providedIn: 'root' })
export class PortfolioDataService {
  constructor(private http: HttpClient) {}

  loadItems(): Observable<PortfolioItem[]> {
    return this.http
      .get('/portfolio-content.xml', { responseType: 'text' })
      .pipe(map((xmlText) => this.parseXml(xmlText)));
  }

  private parseXml(xmlText: string): PortfolioItem[] {
    const parser = new DOMParser();
    const xml = parser.parseFromString(xmlText, 'application/xml');
    const itemNodes = Array.from(xml.getElementsByTagName('item'));

    const getText = (node: Element, tagName: string) => {
      const el = node.getElementsByTagName(tagName)[0];
      return el && el.textContent ? el.textContent.trim() : '';
    };

    return itemNodes.map((node) => {
      const links: PortfolioLink[] = Array.from(node.getElementsByTagName('link')).map((linkNode) => ({
        url: getText(linkNode, 'url'),
        label: getText(linkNode, 'label'),
      }));

      const tagsNode = node.getElementsByTagName('tags')[0];
      const tags: string[] = tagsNode
        ? Array.from(tagsNode.getElementsByTagName('tag'))
            .map((tagNode) => tagNode.textContent?.trim() ?? '')
            .filter((tag) => tag.length > 0)
        : [];

      return {
        title: getText(node, 'title'),
        description: getText(node, 'description'),
        image: getText(node, 'image'),
        date: getText(node, 'date'),
        tags,
        links,
      };
    });
  }
}
