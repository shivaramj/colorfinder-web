package com.example.colorfinder2.network.models;

public class LoginResponse {
    public boolean success;
    public User user;
    public String token;
    public String error;

    public static class User {
        public int id;
        public String email;
        public String name;
        public String created_at;
    }
}
