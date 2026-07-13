import { render, screen } from '@testing-library/react-native';

import { Text } from '@/shared/components';
import { colors, typography } from '@/shared/theme';

describe('Text', () => {
  it('renders children', async () => {
    await render(<Text>Hello</Text>);

    expect(screen.getByText('Hello')).toBeOnTheScreen();
  });

  it('applies the variant type ramp and color token', async () => {
    await render(
      <Text variant="title" color="textMuted">
        Section
      </Text>,
    );

    expect(screen.getByText('Section')).toHaveStyle({
      fontSize: typography.title.fontSize,
      color: colors.textMuted,
    });
  });

  it('allows style overrides without losing variant styles', async () => {
    await render(<Text style={{ textAlign: 'center' }}>Centered</Text>);

    expect(screen.getByText('Centered')).toHaveStyle({
      textAlign: 'center',
      fontSize: typography.body.fontSize,
    });
  });
});
