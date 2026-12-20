package com.velora.velora.security;

import com.velora.velora.repository.UserRepository;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import io.jsonwebtoken.JwtException;

import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter
        extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserRepository userRepository;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserRepository userRepository) {

        this.jwtService = jwtService;
        this.userRepository = userRepository;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain)
            throws ServletException, IOException {

        String header = request.getHeader("Authorization");

        if (header != null && header.startsWith("Bearer ")) {

            String token = header.substring(7);

            try {

                String email = jwtService.extractEmail(token);

                if (SecurityContextHolder.getContext()
                        .getAuthentication() == null) {

                    userRepository.findByEmail(email)
                            .filter(user -> user.isActive())
                            .ifPresent(user -> {

                                var authority =
                                        new SimpleGrantedAuthority(
                                                "ROLE_" + user.getRole().name()
                                        );

                                var authentication =
                                        new UsernamePasswordAuthenticationToken(
                                                user.getEmail(),
                                                null,
                                                List.of(authority)
                                        );

                                SecurityContextHolder.getContext()
                                        .setAuthentication(authentication);
                            });
                }

            } catch (JwtException | IllegalArgumentException ex) {

                response.setStatus(401);
                response.setContentType("application/json");

                response.getWriter().write(
                        "{\"message\":\"Invalid or expired token\"}"
                );

                return;
            }
        }

        filterChain.doFilter(request, response);
    }
}