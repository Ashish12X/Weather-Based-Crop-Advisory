import { render, screen } from '@testing-library/react';
import { CloudRain } from 'lucide-react';
import { WeatherStatCard } from '../components/dashboard/WeatherStatCard.jsx';

describe('WeatherStatCard', () => {
  test('renders label, numeric value, unit, and hint', () => {
    render(
      <WeatherStatCard
        icon={CloudRain}
        label="Rain Probability"
        value={75}
        unit="%"
        hint="Precipitation: 2.1 mm"
      />
    );
    expect(screen.getByText('Rain Probability')).toBeInTheDocument();
    expect(screen.getByText('75')).toBeInTheDocument();
    expect(screen.getByText('%')).toBeInTheDocument();
    expect(screen.getByText('Precipitation: 2.1 mm')).toBeInTheDocument();
  });

  test('renders dash placeholder when value is null', () => {
    render(<WeatherStatCard label="Temperature" value={null} unit="°C" />);
    expect(screen.getByText('—')).toBeInTheDocument();
  });
});
