import { render, screen } from '@testing-library/react';
import { AdvisoryResultCard } from '../components/dashboard/AdvisoryResultCard.jsx';

describe('AdvisoryResultCard', () => {
  test('renders triggered rules with rule IDs, reason, severity, and disclaimer', () => {
    render(
      <AdvisoryResultCard
        advisory={{
          cropName: 'Wheat',
          cropStage: 'Flowering',
          location: { name: 'Nashik', admin1: 'Maharashtra', country: 'India' },
          weatherAvailable: true,
          overallSeverity: 'High',
          summary: '1 advisory rule triggered for Wheat (Flowering).',
          disclaimer: 'Decision-support disclaimer text.',
          generatedAt: '2026-12-30T08:00:00.000Z',
          triggeredRules: [
            {
              ruleId: 'R01',
              title: 'High Probability of Rain',
              conditionDetected: 'Rain probability reached 80%',
              recommendedAction: 'Consider postponing irrigation.',
              reason: 'Exceeds configured threshold of 70%.',
              severity: 'High',
            },
          ],
        }}
      />
    );

    expect(screen.getByText('R01')).toBeInTheDocument();
    expect(screen.getByText('High Probability of Rain')).toBeInTheDocument();
    expect(screen.getByText('Consider postponing irrigation.')).toBeInTheDocument();
    expect(screen.getByText('Decision-support disclaimer text.')).toBeInTheDocument();
  });

  test('renders data-unavailable banner when weatherAvailable is false', () => {
    render(
      <AdvisoryResultCard
        advisory={{
          cropName: 'Rice',
          cropStage: 'Sowing',
          location: { name: 'Pune' },
          weatherAvailable: false,
          overallSeverity: 'High',
          summary: 'Weather data is currently unavailable.',
          disclaimer: 'Guidance only.',
          generatedAt: '2026-12-30T08:00:00.000Z',
          triggeredRules: [],
        }}
      />
    );

    expect(screen.getByText(/Weather Data Unavailable \(R05\)/i)).toBeInTheDocument();
  });
});
