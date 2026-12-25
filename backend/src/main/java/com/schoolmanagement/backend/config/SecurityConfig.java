package com.schoolmanagement.backend.config;

import com.schoolmanagement.backend.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean
    public BCryptPasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        config.setAllowedOrigins(List.of("*"));
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        config.setAllowedHeaders(List.of("*"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(Customizer.withDefaults())
                .csrf(AbstractHttpConfigurer::disable)
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(exceptions -> exceptions
                        .authenticationEntryPoint((request, response, authException) -> {
                            response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"message\":\"Unauthorized: missing or invalid token\"}");
                        })
                        .accessDeniedHandler((request, response, accessDeniedException) -> {
                            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
                            response.setContentType("application/json");
                            response.getWriter().write("{\"message\":\"Forbidden: insufficient permissions\"}");
                        })
                )
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/Schools", "/School/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/AdminReg", "/AdminLogin", "/StudentLogin", "/TeacherLogin", "/SuperAdminReg", "/SuperAdminLogin").permitAll()
                        .requestMatchers("/SuperAdmin/**").hasRole("SUPERADMIN")
                        .requestMatchers(HttpMethod.GET,
                                "/Sclass/Students/**",
                                "/Teachers/**",
                                "/Teacher/**",
                                "/Students/**",
                                "/FreeSubjectList/**"
                        ).hasAnyRole("ADMIN", "TEACHER")
                        .requestMatchers(HttpMethod.GET, "/ComplainList/**", "/Admin/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.GET,
                                "/SclassList/**",
                                "/Sclass/**",
                                "/AllSubjects/**",
                                "/ClassSubjects/**",
                                "/Subject/**",
                                "/Student/**",
                                "/NoticeList/**",
                                "/StudentRules/Config/**",
                                "/StudentRules/My/**",
                                "/Fees/Student/**"
                        ).authenticated()
                        .requestMatchers(HttpMethod.POST, "/ComplainCreate", "/StudentRules/Leave", "/Fees/Pay/**").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/Student/**").authenticated()
                        .requestMatchers(HttpMethod.GET, "/StudentRules/Records/**").hasAnyRole("ADMIN", "TEACHER")
                        .requestMatchers(HttpMethod.GET, "/Fees/School/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.POST, "/StudentRules/Warning").hasAnyRole("ADMIN", "TEACHER")
                        .requestMatchers(HttpMethod.POST, "/Fees/Create", "/StudentRules/Calendar/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/StudentRules/Record/**").hasAnyRole("ADMIN", "TEACHER")
                        .requestMatchers(HttpMethod.DELETE, "/StudentRules/Record/**").hasAnyRole("ADMIN", "TEACHER")
                        .requestMatchers(HttpMethod.DELETE, "/Fees/**", "/StudentRules/Calendar/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/StudentRules/Config/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT,
                                "/UpdateExamResult/**",
                                "/StudentAttendance/**",
                                "/RemoveAllStudentsSubAtten/**",
                                "/RemoveAllStudentsAtten/**",
                                "/RemoveStudentSubAtten/**",
                                "/RemoveStudentAtten/**"
                        ).hasAnyRole("ADMIN", "TEACHER")
                        .requestMatchers(HttpMethod.POST,
                                "/SclassCreate",
                                "/SclassSetup",
                                "/Sclasses/BulkDelete",
                                "/SubjectCreate",
                                "/Subjects/BulkDelete",
                                "/StudentReg",
                                "/TeacherReg",
                                "/TeacherAttendance/**",
                                "/NoticeCreate"
                        ).hasRole("ADMIN")
                        .requestMatchers(HttpMethod.PUT, "/TeacherSubject", "/Notice/**", "/Sclass/**").hasRole("ADMIN")
                        .requestMatchers(HttpMethod.DELETE,
                                "/Sclass/**", "/Sclasses/**",
                                "/Subject/**", "/Subjects/**", "/SubjectsClass/**",
                                "/Student/**", "/Students/**", "/StudentsClass/**",
                                "/Teacher/**", "/Teachers/**", "/TeachersClass/**",
                                "/Notice/**", "/Notices/**"
                        ).hasRole("ADMIN")
                        .anyRequest().authenticated()
                )
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
