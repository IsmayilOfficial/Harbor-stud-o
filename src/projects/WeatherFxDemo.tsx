import { LiveApiShowcase } from '../components/LiveApiShowcase';

export function WeatherFxDemo() {
  return (
    <div className="space-y-4">
      <LiveApiShowcase defaultMode="weather" />
    </div>
  );
}
