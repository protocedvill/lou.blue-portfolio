import { animate, query, style, transition, trigger } from '@angular/animations';

// A restrained fade + rise on the entering view only — the outgoing view is
// removed instantly (no :leave animation), so there's never a moment where
// two route views coexist in the DOM and no absolute-positioning/height
// juggling is needed to keep the layout stable during the transition.
export const routeAnimations = trigger('routeAnimations', [
  transition('* <=> *', [
    query(
      ':enter',
      [
        style({ opacity: 0, transform: 'translateY(8px)' }),
        animate('220ms ease', style({ opacity: 1, transform: 'translateY(0)' })),
      ],
      { optional: true }
    ),
  ]),
]);
