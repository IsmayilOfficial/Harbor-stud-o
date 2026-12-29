import type { ProjectId } from './projects';
import colorFlipperRaw from '../projects/ColorFlipper.tsx?raw';
import counterRaw from '../projects/Counter.tsx?raw';
import reviewsRaw from '../projects/Reviews.tsx?raw';
import navbarRaw from '../projects/NavbarDemo.tsx?raw';
import sidebarRaw from '../projects/SidebarDemo.tsx?raw';
import modalRaw from '../projects/ModalDemo.tsx?raw';
import questionsRaw from '../projects/Questions.tsx?raw';
import menuRaw from '../projects/Menu.tsx?raw';
import videoRaw from '../projects/VideoDemo.tsx?raw';
import scrollRaw from '../projects/ScrollDemo.tsx?raw';
import tabsRaw from '../projects/TabsDemo.tsx?raw';
import countdownRaw from '../projects/CountdownTimer.tsx?raw';
import loremRaw from '../projects/LoremIpsum.tsx?raw';
import groceryRaw from '../projects/GroceryBud.tsx?raw';
import sliderRaw from '../projects/Slider.tsx?raw';
import weatherFxRaw from '../projects/WeatherFxDemo.tsx?raw';

export interface ProjectSourceEntry {
  filename: string;
  code: string;
}

export const PROJECT_SOURCES: Record<ProjectId, ProjectSourceEntry> = {
  'color-flipper': { filename: 'ColorFlipper.tsx', code: colorFlipperRaw },
  counter: { filename: 'Counter.tsx', code: counterRaw },
  reviews: { filename: 'Reviews.tsx', code: reviewsRaw },
  navbar: { filename: 'NavbarDemo.tsx', code: navbarRaw },
  sidebar: { filename: 'SidebarDemo.tsx', code: sidebarRaw },
  modal: { filename: 'ModalDemo.tsx', code: modalRaw },
  questions: { filename: 'Questions.tsx', code: questionsRaw },
  menu: { filename: 'Menu.tsx', code: menuRaw },
  video: { filename: 'VideoDemo.tsx', code: videoRaw },
  scroll: { filename: 'ScrollDemo.tsx', code: scrollRaw },
  tabs: { filename: 'TabsDemo.tsx', code: tabsRaw },
  'countdown-timer': { filename: 'CountdownTimer.tsx', code: countdownRaw },
  'lorem-ipsum': { filename: 'LoremIpsum.tsx', code: loremRaw },
  'grocery-bud': { filename: 'GroceryBud.tsx', code: groceryRaw },
  slider: { filename: 'Slider.tsx', code: sliderRaw },
  'weather-fx': { filename: 'WeatherFxDemo.tsx', code: weatherFxRaw },
};
