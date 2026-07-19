package com.pgmanagement.pg_managemnt_system.config;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Configuration;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.web.servlet.config.annotation.PathMatchConfigurer;
import org.springframework.web.servlet.config.annotation.ResourceHandlerRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;
import org.springframework.web.servlet.resource.PathResourceResolver;

import java.io.IOException;

/**
 * ✅ WebConfig — SPA (React) + Spring Boot integration
 *
 * Problem: React Router ka /pg/1, /admin, /login etc. refresh karne pe
 *          Spring Boot 404 ya JSON return karta tha.
 *
 * Fix: Static resources serve karo (React build files)
 *      Agar koi file na mile toh index.html return karo (SPA fallback)
 *      REST API routes (/pg, /auth etc.) pehle match hote hain toh unhe koi issue nahi
 */
@Configuration
public class WebConfig implements WebMvcConfigurer {

    @Override
    public void configurePathMatch(PathMatchConfigurer configurer) {
        configurer.setUseTrailingSlashMatch(true);
    }

    @Override
    public void addResourceHandlers(ResourceHandlerRegistry registry) {
        registry
                .addResourceHandler("/**")
                .addResourceLocations("classpath:/static/")
                .resourceChain(true)
                .addResolver(new PathResourceResolver() {
                    @Override
                    protected Resource getResource(String resourcePath, Resource location) throws IOException {
                        Resource requestedResource = location.createRelative(resourcePath);

                        // ✅ Agar actual file exist karti hai (JS, CSS, images etc.) toh wahi return karo
                        if (requestedResource.exists() && requestedResource.isReadable()) {
                            return requestedResource;
                        }

                        // ✅ Koi file nahi mili — React SPA ke liye index.html return karo
                        // Ye /pg/1, /admin, /login etc. sab routes handle karega
                        Resource indexHtml = new ClassPathResource("/static/index.html");
                        if (indexHtml.exists()) {
                            return indexHtml;
                        }

                        return null;
                    }
                });
    }
}