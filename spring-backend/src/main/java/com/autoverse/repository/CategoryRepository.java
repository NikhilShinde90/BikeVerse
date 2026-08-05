package com.autoverse.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import com.autoverse.entity.Category;

public interface CategoryRepository extends JpaRepository<Category, Long> {
	
}
