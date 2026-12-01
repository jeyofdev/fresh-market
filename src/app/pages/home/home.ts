import { Component } from '@angular/core';
import { ProductHeroSection } from '@app/components/sections/hero/product-hero-section/product-hero-section';

@Component({
  selector: 'app-home',
  imports: [ProductHeroSection],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
