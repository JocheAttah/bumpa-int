import { render, screen, userEvent } from '@testing-library/react-native';
import { useState } from 'react';

import { ErrorBoundary, Text } from '@/shared/components';

function Bomb({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('boom');
  }
  return <Text>All good</Text>;
}

function Harness({ initiallyBroken }: { initiallyBroken: boolean }) {
  const [broken] = useState(initiallyBroken);
  return (
    <ErrorBoundary>
      <Bomb shouldThrow={broken} />
    </ErrorBoundary>
  );
}

describe('ErrorBoundary', () => {
  beforeEach(() => {
    // React logs caught render errors; keep test output clean
    jest.spyOn(console, 'error').mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders children when nothing throws', async () => {
    await render(<Harness initiallyBroken={false} />);

    expect(screen.getByText('All good')).toBeOnTheScreen();
  });

  it('catches render errors and shows the recovery screen', async () => {
    await render(<Harness initiallyBroken />);

    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();
    expect(screen.getByText(/your cart is safe/i)).toBeOnTheScreen();
    expect(screen.getByRole('button', { name: 'Try again' })).toBeOnTheScreen();
  });

  it('re-renders children after reset', async () => {
    const user = userEvent.setup();

    function Recoverable() {
      const [attempt, setAttempt] = useState(0);
      return (
        <ErrorBoundary>
          {/* throws on first render, recovers after reset triggers a re-render */}
          <RecoverableChild attempt={attempt} onMount={() => setAttempt((a) => a + 1)} />
        </ErrorBoundary>
      );
    }
    function RecoverableChild({ attempt, onMount }: { attempt: number; onMount: () => void }) {
      if (attempt === 0) {
        onMount();
        throw new Error('first render fails');
      }
      return <Text>Recovered</Text>;
    }

    await render(<Recoverable />);
    expect(screen.getByText('Something went wrong')).toBeOnTheScreen();

    await user.press(screen.getByRole('button', { name: 'Try again' }));

    expect(screen.getByText('Recovered')).toBeOnTheScreen();
  });
});
