package com.autoverse.service;

import java.util.List;
import com.autoverse.entity.Category;

public interface CategoryService {
    List<Category> getAllCategories();
    Category saveCategory(Category category);

}
