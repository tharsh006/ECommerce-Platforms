package com.ecommerce.platform.config;

import com.ecommerce.platform.model.Product;
import com.ecommerce.platform.model.User;
import com.ecommerce.platform.repository.ProductRepository;
import com.ecommerce.platform.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.List;

@Configuration
public class DataSeeder {

    @Bean
    CommandLineRunner seedDatabase(UserRepository userRepo, ProductRepository productRepo, PasswordEncoder encoder) {
        return args -> {
            if (!userRepo.existsByEmail("admin@store.com")) {
                userRepo.save(new User("admin@store.com", "Store Admin", encoder.encode("admin123"), "ADMIN"));
            }
            if (!userRepo.existsByEmail("aarav@example.com")) {
                userRepo.save(new User("aarav@example.com", "Aarav Sharma", encoder.encode("pass123"), "CUSTOMER"));
            }
            if (productRepo.count() == 0) {
                productRepo.saveAll(List.of(
                    new Product("Keychron K2 Wireless Mechanical Keyboard", "Hot-swappable RGB tactile switches with Mac & Windows keycaps.", "Peripherals", 7499.0, 20, 4.8, "https://unsplash.com"),
                    new Product("Logitech MX Master 3S Mouse", "Ultra-fast MagSpeed electromagnetic scrolling and 8K DPI sensor.", "Peripherals", 8995.0, 35, 4.9, "https://unsplash.com"),
                    new Product("LG UltraGear 27\" 4K 144Hz Monitor", "IPS UHD display with 1ms response time and HDR400 support.", "Displays", 32999.0, 12, 4.7, "https://unsplash.com"),
                    new Product("Sony WH-1000XM5 Headphones", "Industry-leading active noise cancellation with 30-hour battery.", "Audio", 26990.0, 18, 4.9, "https://unsplash.com"),
                    new Product("CalDigit TS4 Thunderbolt 4 Dock", "18-port connectivity hub with 98W laptop charging.", "Accessories", 18500.0, 10, 4.6, "https://unsplash.com"),
                    new Product("Apple AirPods Pro (2nd Gen)", "Adaptive Transparency, Personalized Spatial Audio, MagSafe case.", "Audio", 24900.0, 25, 4.8, "https://unsplash.com"),
                    new Product("Samsung T7 Shield 2TB Portable SSD", "Rugged USB 3.2 Gen 2 external SSD up to 1,050 MB/s.", "Storage", 14499.0, 30, 4.8, "https://unsplash.com"),
                    new Product("Ergonomic Mesh Office Chair", "Adjustable lumbar support, 4D armrests, and breathable mesh.", "Furniture", 16999.0, 8, 4.5, "https://unsplash.com")
                ));
            }
        };
    }
}
