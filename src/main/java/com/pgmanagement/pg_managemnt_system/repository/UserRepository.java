package com.pgmanagement.pg_managemnt_system.repository;


import com.pgmanagement.pg_managemnt_system.domain.USER_ROLE;
import com.pgmanagement.pg_managemnt_system.entities.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    // login ke liye
    Optional<User> findByEmail(String email);

    // email exist check
    boolean existsByEmail(String email);

    // role ke according users
    List<User> findByRole(USER_ROLE role);

    long countByRole(USER_ROLE role);

}