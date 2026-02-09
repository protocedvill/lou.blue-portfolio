import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpClientModule } from '@angular/common/http';

@Component({
  selector: 'app-portfolio',
  imports: [CommonModule, HttpClientModule],
  templateUrl: './portfolio.component.html',
  styleUrl: './portfolio.component.css'
})
export class PortfolioComponent {
  // start empty; will be populated from XML
  portfolioItems: Array<any> = [];
  selectedItem: any = null;

  constructor(private http: HttpClient) {}

  ngOnInit(): void {
    // Only run XML loading in the browser (DOMParser and window are undefined on server)
    if (typeof window !== 'undefined') {
      this.loadFromXml();
    }
  }

  openPopup(item: any) {
    this.selectedItem = item;
  }

  closePopup() {
    this.selectedItem = null;
  }

  private loadFromXml() {
    // XML file is placed in src/assets/portfolio-content.xml
    this.http.get('/portfolio-content.xml', { responseType: 'text' })
      .subscribe({
        next: (xmlText) => this.parseXmlToItems(xmlText),
        error: (err) => {
          console.error('Failed to load portfolio XML', err);
        }
      });
  }

  private parseXmlToItems(xmlText: string) {
    try {
      const parser = new DOMParser();
      const xml = parser.parseFromString(xmlText, 'application/xml');
      const itemNodes = Array.from(xml.getElementsByTagName('item'));
      this.portfolioItems = itemNodes.map((node) => {
        const getText = (tagName: string) => {
          const el = node.getElementsByTagName(tagName)[0];
          return el && el.textContent ? el.textContent.trim() : '';
        };

        const links: Array<any> = Array.from(node.getElementsByTagName('link')).map((linkNode) => ({
          url: getInnerText(linkNode, 'url'),
          label: getInnerText(linkNode, 'label'),
        }));

        return {
          title: getText('title'),
          description: getText('description'),
          image: getText('image'),
          links,
        };
      });
    } catch (e) {
      console.error('Error parsing portfolio XML', e);
    }

    function getInnerText(parent: Element, tagName: string) {
      const el = parent.getElementsByTagName(tagName)[0];
      return el && el.textContent ? el.textContent.trim() : '';
    }
  }

}
