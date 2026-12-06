import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-product-hero-section',
  imports: [],
  templateUrl: './product-hero-section.html',
})
export class ProductHeroSection {
  ariaLabel = input<string>('Mise en avant du marché');
  badgeIcon = input<string>('verified');
  badgeText = input<string>('Récolte du jour · Producteurs locaux');
  title = input<string>('La fraîcheur du marché, livrée chez vous.');
  description = input<string>(
    'Découvrez nos fruits gorgés de soleil, légumes de saison et épices aromatiques sélectionnés chaque matin.',
  );
  ctaLabel = input<string>('Découvrir le catalogue');
  ctaHref = input<string>('#catalogue');
  ctaIcon = input<string>('arrow_downward');
  imageSrc = input<string>(
    'https://images.unsplash.com/photo-1583743089659-861602b970d3?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D',
  );
  imageAlt = input<string>(
    'Étal coloré de fruits frais, tomates anciennes et épices dorées au soleil',
  );

  ctaClick = output<Event>();

  onCtaClick(event: Event): void {
    this.ctaClick.emit(event);
  }
}
