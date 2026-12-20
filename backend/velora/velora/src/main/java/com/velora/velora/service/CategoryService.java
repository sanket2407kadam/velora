package com.velora.velora.service;

import com.velora.velora.entity.CategoryEntity;
import com.velora.velora.repository.CategoryRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;

    public CategoryService(CategoryRepository categoryRepository) {
        this.categoryRepository = categoryRepository;
    }

    public List<CategoryEntity> getAllCategories() {
        return categoryRepository.findAll();
    }

    public CategoryEntity getCategoryById(Long id) {
        return categoryRepository.findById(id)
                .orElseThrow(() ->
                        new RuntimeException("Category not found with id: " + id));
    }

    public CategoryEntity createCategory(CategoryEntity category) {

        if (categoryRepository.existsByNameIgnoreCase(category.getName())) {
            throw new RuntimeException("Category already exists");
        }

        return categoryRepository.save(category);
    }

    public CategoryEntity updateCategory(Long id, CategoryEntity updatedCategory) {

        CategoryEntity category = getCategoryById(id);

        if (categoryRepository.existsByNameIgnoreCaseAndIdNot(
                updatedCategory.getName(), id)) {
            throw new RuntimeException("Category name already exists");
        }

        category.setName(updatedCategory.getName());
        category.setDescription(updatedCategory.getDescription());
        category.setImageUrl(updatedCategory.getImageUrl());
        category.setActive(updatedCategory.getActive());

        return categoryRepository.save(category);
    }

    public void deleteCategory(Long id) {
        CategoryEntity category = getCategoryById(id);
        categoryRepository.delete(category);
    }
}