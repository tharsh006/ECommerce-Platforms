package com.ecommerce.platform.repository;

import com.ecommerce.platform.model.CustomerOrder;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {
    List<CustomerOrder> findByUserEmailOrderByCreatedAtDesc(String userEmail);
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();
}
