import 'package:flutter/material.dart';

class ProductFormResult {
  ProductFormResult({
    required this.name,
    required this.price,
    required this.category,
    required this.stock,
    this.description,
    this.brand,
    this.imageUrl,
  });
  final String name;
  final double price;
  final String category;
  final int stock;
  final String? description;
  final String? brand;
  final String? imageUrl;
}

Future<ProductFormResult?> showProductFormDialog(BuildContext context,
    {ProductFormResult? initial}) {
  return showDialog<ProductFormResult>(
    context: context,
    builder: (ctx) => _ProductFormDialog(initial: initial),
  );
}

class _ProductFormDialog extends StatefulWidget {
  const _ProductFormDialog({this.initial});
  final ProductFormResult? initial;

  @override
  State<_ProductFormDialog> createState() => _ProductFormDialogState();
}

class _ProductFormDialogState extends State<_ProductFormDialog> {
  late final TextEditingController _nameCtrl;
  late final TextEditingController _priceCtrl;
  late final TextEditingController _categoryCtrl;
  late final TextEditingController _stockCtrl;
  late final TextEditingController _descCtrl;
  late final TextEditingController _brandCtrl;
  late final TextEditingController _imageCtrl;
  final _formKey = GlobalKey<FormState>();

  @override
  void initState() {
    super.initState();
    _nameCtrl = TextEditingController(text: widget.initial?.name ?? '');
    _priceCtrl =
        TextEditingController(text: widget.initial?.price.toString() ?? '');
    _categoryCtrl = TextEditingController(text: widget.initial?.category ?? '');
    _stockCtrl =
        TextEditingController(text: widget.initial?.stock.toString() ?? '0');
    _descCtrl = TextEditingController(text: widget.initial?.description ?? '');
    _brandCtrl = TextEditingController(text: widget.initial?.brand ?? '');
    _imageCtrl = TextEditingController(text: widget.initial?.imageUrl ?? '');
  }

  @override
  void dispose() {
    _nameCtrl.dispose();
    _priceCtrl.dispose();
    _categoryCtrl.dispose();
    _stockCtrl.dispose();
    _descCtrl.dispose();
    _brandCtrl.dispose();
    _imageCtrl.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return AlertDialog(
      title: Text(widget.initial == null ? 'Thêm sản phẩm' : 'Sửa sản phẩm'),
      content: SingleChildScrollView(
        child: Form(
          key: _formKey,
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              TextFormField(
                controller: _nameCtrl,
                decoration: const InputDecoration(labelText: 'Tên'),
                validator: (v) => (v == null || v.isEmpty) ? 'Nhập tên' : null,
              ),
              TextFormField(
                controller: _priceCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Giá'),
                validator: (v) => (v == null || double.tryParse(v) == null)
                    ? 'Nhập giá hợp lệ'
                    : null,
              ),
              TextFormField(
                controller: _categoryCtrl,
                decoration: const InputDecoration(labelText: 'Danh mục'),
                validator: (v) =>
                    (v == null || v.isEmpty) ? 'Nhập danh mục' : null,
              ),
              TextFormField(
                controller: _stockCtrl,
                keyboardType: TextInputType.number,
                decoration: const InputDecoration(labelText: 'Tồn kho'),
                validator: (v) => (v == null || int.tryParse(v) == null)
                    ? 'Nhập tồn kho'
                    : null,
              ),
              TextFormField(
                controller: _brandCtrl,
                decoration:
                    const InputDecoration(labelText: 'Thương hiệu (tùy chọn)'),
              ),
              TextFormField(
                controller: _descCtrl,
                decoration:
                    const InputDecoration(labelText: 'Mô tả (tùy chọn)'),
              ),
              TextFormField(
                controller: _imageCtrl,
                decoration:
                    const InputDecoration(labelText: 'Ảnh (URL, tùy chọn)'),
              ),
            ],
          ),
        ),
      ),
      actions: [
        TextButton(
            onPressed: () => Navigator.of(context).pop(),
            child: const Text('Hủy')),
        ElevatedButton(
          onPressed: () {
            if (!_formKey.currentState!.validate()) return;
            Navigator.of(context).pop(ProductFormResult(
              name: _nameCtrl.text.trim(),
              price: double.parse(_priceCtrl.text.trim()),
              category: _categoryCtrl.text.trim(),
              stock: int.parse(_stockCtrl.text.trim()),
              description:
                  _descCtrl.text.trim().isEmpty ? null : _descCtrl.text.trim(),
              brand: _brandCtrl.text.trim().isEmpty
                  ? null
                  : _brandCtrl.text.trim(),
              imageUrl: _imageCtrl.text.trim().isEmpty
                  ? null
                  : _imageCtrl.text.trim(),
            ));
          },
          child: const Text('Lưu'),
        ),
      ],
    );
  }
}
