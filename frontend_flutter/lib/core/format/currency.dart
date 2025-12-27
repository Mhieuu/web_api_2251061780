String formatCurrency(num value, {String suffix = ' đ'}) {
  final raw = value.toStringAsFixed(0);
  final formatted = raw.replaceAllMapped(
    RegExp(r'\B(?=(\d{3})+(?!\d))'),
    (m) => '.',
  );
  return '$formatted$suffix';
}
