import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-product-hero-section',
  imports: [],
  templateUrl: './product-hero-section.html',
  styleUrl: './product-hero-section.css',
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
    'https://lh3.googleusercontent.com/aida/ALJJyrAjryu-bAdboK5lUrvtQWNqZCOeoPrHc_6ueoN-_zYJ_L9OlQX3VOKZ8RWWoUK4lGOCCzyA2KI3WbqEuCWalxYcKPOkpw16jqJiY0x4PVAK5iT7dXbkas_3hAQmE1ye-HiDNTGCxUbHm_K81ci-JNUZGuUw4Mp8BBdUzchGr-pR99rbxcS7QfijnWQeNbNmi3-t7JvjVEADSfO3YF-sKag6rJmh8CdxUKqKmsgl3sciVwlv0k4xzx75kddG9g',
  );
  imageAlt = input<string>(
    'Étal coloré de fruits frais, tomates anciennes et épices dorées au soleil',
  );

  ctaClick = output<Event>();

  onCtaClick(event: Event): void {
    this.ctaClick.emit(event);
  }
}
