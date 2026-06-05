package com.cms.auth;

import com.cms.common.BusinessException;
import com.cms.common.Result;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {
    private final JdbcTemplate jdbcTemplate;
    private final PasswordEncoder passwordEncoder;
    private final JwtTokenProvider jwtTokenProvider;

    @PostMapping("/login")
    public Result<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        Map<String, Object> user = jdbcTemplate.queryForList(
                "SELECT username, password, role FROM cms_user WHERE username = ? AND del_flag = false LIMIT 1",
                request.getUsername()
        ).stream().findFirst().orElseThrow(() -> new BusinessException(401, "Invalid username or password"));

        String encodedPassword = String.valueOf(user.get("password"));
        if (!passwordEncoder.matches(request.getPassword(), encodedPassword)) {
            throw new BusinessException(401, "Invalid username or password");
        }
        String username = String.valueOf(user.get("username"));
        String role = String.valueOf(user.get("role"));
        String token = jwtTokenProvider.generateToken(username, role);
        return Result.ok(new LoginResponse(token, username, role));
    }

    @PostMapping("/logout")
    public Result<String> logout() {
        return Result.ok("Stateless JWT logout. Remove the token on the client.");
    }

    @Getter
    @Setter
    public static class LoginRequest {
        @NotBlank
        private String username;
        @NotBlank
        private String password;
    }

    public record LoginResponse(String token, String username, String role) {}
}
