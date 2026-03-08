import React, { PropsWithChildren } from 'react';
import { SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors } from '../theme/colors';

type Props = PropsWithChildren<{
  title: string;
  subtitle?: string;
  scroll?: boolean;
}>;

export function ScreenContainer({ title, subtitle, scroll = true, children }: Props) {
  const header = (
    <>
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      <View style={styles.children}>{children}</View>
    </>
  );

  return (
    <SafeAreaView style={styles.safe}>
      {scroll ? (
        <ScrollView style={styles.body} contentContainerStyle={styles.content}>
          {header}
        </ScrollView>
      ) : (
        <View style={styles.body}>{header}</View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  body: { flex: 1, paddingHorizontal: 16 },
  content: { paddingBottom: 24 },
  title: { fontSize: 28, fontWeight: '700', color: colors.text, marginTop: 8 },
  subtitle: { color: colors.muted, marginTop: 6, fontSize: 15 },
  children: { marginTop: 20, gap: 12 },
});
