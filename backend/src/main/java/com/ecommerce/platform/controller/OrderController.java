package com.ecommerce.platform.controller;

import com.ecommerce.platform.model.CustomerOrder;
import com.ecommerce.platform.model.OrderItem;
import com.ecommerce.platform.model.Product;
import com.ecommerce.platform.repository.OrderRepository;
import com.ecommerce.platform.repository.ProductRepository;
import jakarta.transaction.Transactional;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
public class OrderController {

    private final OrderRepository orderRepo;
    private final ProductRepository productRepo;

    public OrderController(OrderRepository orderRepo, ProductRepository productRepo) {
        this.orderRepo = orderRepo;
        this.productRepo = productRepo;
    }

    @PostMapping("/api/orders/checkout")
    @Transactional
    public ResponseEntity<?> checkout(@RequestBody Map<String, Object> body, Authentication auth) {
        String address = String.valueOf(body.getOrDefault("shippingAddress", ""));
        String paymentMethod = String.valueOf(body.getOrDefault("paymentMethod", "RAZORPAY"));
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> cartItems = (List<Map<String, Object>>) body.get("items");

        if (cartItems == null || cartItems.isEmpty() || address.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Shipping address and cart items are required"));
        }

        String orderNum = "ORD-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
        CustomerOrder order = new CustomerOrder(orderNum, auth.getName(), address, paymentMethod, 0.0, "PLACED");
        double total = 0.0;

        for (Map<String, Object> item : cartItems) {
            Long productId = Long.valueOf(String.valueOf(item.get("productId")));
            int qty = Integer.parseInt(String.valueOf(item.get("quantity")));

            Product prod = productRepo.findById(productId)
                    .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));
            if (prod.getStock() < qty) {
                return ResponseEntity.badRequest().body(Map.of("error", "Insufficient stock for " + prod.getName()));
            }
            prod.setStock(prod.getStock() - qty);
            productRepo.save(prod);

            order.getItems().add(new OrderItem(prod.getId(), prod.getName(), qty, prod.getPrice(), order));
            total += prod.getPrice() * qty;
        }

        CustomerOrder saved = orderRepo.save(new CustomerOrder(
                orderNum, auth.getName(), address, paymentMethod, Math.round(total * 100.0) / 100.0, "PLACED"));
        for (OrderItem oi : order.getItems()) {
            saved.getItems().add(new OrderItem(oi.getProductId(), oi.getProductName(), oi.getQuantity(), oi.getUnitPrice(), saved));
        }
        return ResponseEntity.ok(orderRepo.save(saved));
    }

    @GetMapping("/api/orders/my")
    public List<CustomerOrder> myOrders(Authentication auth) {
        return orderRepo.findByUserEmailOrderByCreatedAtDesc(auth.getName());
    }

    @PatchMapping("/api/orders/{id}/cancel")
    public ResponseEntity<?> cancelOrder(@PathVariable Long id, Authentication auth) {
        CustomerOrder order = orderRepo.findById(id).orElse(null);
        if (order == null || !order.getUserEmail().equals(auth.getName())) {
            return ResponseEntity.status(403).body(Map.of("error", "Unauthorized"));
        }
        if (!"PLACED".equals(order.getStatus())) {
            return ResponseEntity.badRequest().body(Map.of("error", "Only PLACED orders can be cancelled"));
        }
        order.setStatus("CANCELLED");
        return ResponseEntity.ok(orderRepo.save(order));
    }

    @GetMapping("/api/admin/orders")
    public List<CustomerOrder> allOrders() {
        return orderRepo.findAllByOrderByCreatedAtDesc();
    }

    @PatchMapping("/api/admin/orders/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        CustomerOrder order = orderRepo.findById(id).orElse(null);
        if (order == null) return ResponseEntity.notFound().build();
        order.setStatus(body.getOrDefault("status", "SHIPPED"));
        return ResponseEntity.ok(orderRepo.save(order));
    }
}
