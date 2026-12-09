package com.realtimechat.user.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class UpdateProfileRequest {

    @NotBlank(message = "Tên hiển thị không được để trống.")
    @Size(min = 2, max = 100, message = "Tên hiển thị phải từ 2 đến 100 ký tự.")
    private String displayName;

    @Size(max = 255, message = "Đường dẫn ảnh đại diện không được vượt quá 255 ký tự.")
    @Pattern(
            regexp = "^$|^(https?://.+)$",
            message = "Đường dẫn ảnh đại diện phải bắt đầu bằng http:// hoặc https://."
    )
    private String avatarUrl;
}
