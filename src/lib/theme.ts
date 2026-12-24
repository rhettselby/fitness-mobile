// Shared colors, spacing and font sizes.

import { StyleSheet } from 'react-native';

export const colors = {
  background: '#F5F6F8',
  card: '#FFFFFF',
  text: '#111827',
  muted: '#6B7280',
  border: '#E5E7EB',
  primary: '#2563EB',
  onPrimary: '#FFFFFF',
  danger: '#DC2626',
  success: '#16A34A',
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24 };

export const fontSize = { sm: 13, md: 16, lg: 20, xl: 28 };

export const radius = 10;

// Building blocks every screen shares, so screens only style what is unique to them.
export const ui = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  title: { fontSize: fontSize.xl, fontWeight: '700', color: colors.text },
  heading: { fontSize: fontSize.lg, fontWeight: '600', color: colors.text },
  text: { fontSize: fontSize.md, color: colors.text },
  muted: { fontSize: fontSize.sm, color: colors.muted },
  error: { fontSize: fontSize.sm, color: colors.danger },
  link: { fontSize: fontSize.md, color: colors.primary, fontWeight: '600' },
  card: { backgroundColor: colors.card, borderRadius: radius, padding: spacing.lg, gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
    padding: spacing.md,
    fontSize: fontSize.md,
    color: colors.text,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  buttonText: { color: colors.onPrimary, fontSize: fontSize.md, fontWeight: '600' },
  // A quieter button for secondary actions.
  buttonOutline: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
  },
  buttonOutlineText: { color: colors.primary, fontSize: fontSize.sm, fontWeight: '600' },
  disabled: { opacity: 0.5 },
});
