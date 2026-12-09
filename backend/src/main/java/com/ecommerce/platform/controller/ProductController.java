package com.ecommerce.platform.controller;

import com.ecommerce.platform.model.Product;
import com.ecommerce.platform.repository.ProductRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
public class ProductController {

    private final ProductRepository productRepo;

    public ProductController(ProductRepository productRepo) {
        this.productRepo = productRepo;
    }

    @GetMapping("/api/products")
    public List<Product> listProducts(@RequestParam(required = false) String category,
                                      @RequestParam(required = false) String q) {
        if (q != null && !q.isBlank()) return productRepo.findByNameContainingIgnoreCase(q);
        if (category != null && !category.isBlank() && !"All".equalsIgnoreCase(category)) {
            return productRepo.findByCategoryIgnoreCase(category);
        }
        return productRepo.findAll();
    }

    @GetMapping("/api/products/{id}")
    public ResponseEntity<Product> getProduct(@PathVariable Long id) {
        return productRepo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/api/admin/products")
    public Product addProduct(@RequestBody Product product) {
        return productRepo.save(product);
    }

    @DeleteMapping("/api/admin/products/{id}")
    public ResponseEntity<Void> deleteProduct(@PathVariable Long id) {
        productRepo.deleteById(id);
        return ResponseEntity.noContent().build();
    }
}
