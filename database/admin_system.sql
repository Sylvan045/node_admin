-- 创建数据库
-- CREATE DATABASE IF NOT EXISTS admin_system DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE admin_system;
/*
 Navicat Premium Data Transfer

 Source Server         : 本地服务
 Source Server Type    : MySQL
 Source Server Version : 80040
 Source Host           : localhost:3306
 Source Schema         : admin_system

 Target Server Type    : MySQL
 Target Server Version : 80040
 File Encoding         : 65001

 Date: 08/08/2025 09:35:59
*/

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ----------------------------
-- Table structure for departments
-- ----------------------------
DROP TABLE IF EXISTS `departments`;
CREATE TABLE `departments`  (
                                `id` int NOT NULL AUTO_INCREMENT,
                                `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '部门名称',
                                `parent_id` int NULL DEFAULT 0 COMMENT '父部门ID',
                                `sort` int NULL DEFAULT 0 COMMENT '排序',
                                `status` tinyint NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
                                `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                                `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                                PRIMARY KEY (`id`) USING BTREE,
                                INDEX `idx_parent_id`(`parent_id` ASC) USING BTREE,
                                INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 6 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '部门表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of departments
-- ----------------------------
INSERT INTO `departments` VALUES (1, '技术部', 0, 1, 1, '2025-08-04 10:24:41', '2025-08-04 10:24:41');
INSERT INTO `departments` VALUES (2, '产品部', 0, 2, 1, '2025-08-04 10:24:41', '2025-08-04 10:24:41');
INSERT INTO `departments` VALUES (3, '运营部', 0, 3, 1, '2025-08-04 10:24:41', '2025-08-04 10:24:41');
INSERT INTO `departments` VALUES (4, '前端组', 1, 1, 1, '2025-08-04 10:24:41', '2025-08-04 10:24:41');
INSERT INTO `departments` VALUES (5, '后端组', 1, 2, 1, '2025-08-04 10:24:41', '2025-08-04 10:24:41');

-- ----------------------------
-- Table structure for dictionaries
-- ----------------------------
DROP TABLE IF EXISTS `dictionaries`;
CREATE TABLE `dictionaries`  (
                                 `id` int NOT NULL AUTO_INCREMENT,
                                 `dict_type` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '字典类型',
                                 `dict_name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '字典名称',
                                 `dict_value` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '字典值',
                                 `sort` int NULL DEFAULT 0 COMMENT '排序',
                                 `status` tinyint NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
                                 `remark` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '备注',
                                 `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                                 `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                                 `parent_id` int NULL DEFAULT 0 COMMENT '父字典ID',
                                 `type` enum('category','item') CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'item' COMMENT '字典类型：category-分类，item-字典项',
                                 `level` int NULL DEFAULT 1 COMMENT '层级深度',
                                 `path` varchar(500) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '层级路径，如：1/2/3',
                                 PRIMARY KEY (`id`) USING BTREE,
                                 INDEX `idx_dict_type`(`dict_type` ASC) USING BTREE,
                                 INDEX `idx_status`(`status` ASC) USING BTREE,
                                 INDEX `idx_dict_parent_id`(`parent_id` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 1000 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '字典表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of dictionaries
-- ----------------------------
INSERT INTO `dictionaries` VALUES (1, 'system_config', '系统配置', NULL, 1, 1, '系统相关配置字典', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 0, 'category', 1, '1');
INSERT INTO `dictionaries` VALUES (2, 'business_config', '业务配置', NULL, 2, 1, '业务相关配置字典', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 0, 'category', 1, '2');
INSERT INTO `dictionaries` VALUES (3, 'user_config', '用户配置', NULL, 3, 1, '用户相关配置字典', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 0, 'category', 1, '3');
INSERT INTO `dictionaries` VALUES (11, 'sys_status', '状态管理', NULL, 1, 1, '系统状态相关字典', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 1, 'category', 2, '1,11');
INSERT INTO `dictionaries` VALUES (12, 'sys_type', '类型管理', NULL, 2, 1, '系统类型相关字典', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 1, 'category', 2, '1,12');
INSERT INTO `dictionaries` VALUES (13, 'sys_level', '等级管理', NULL, 3, 1, '系统等级相关字典', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 1, 'category', 2, '1,13');
INSERT INTO `dictionaries` VALUES (21, 'order_config', '订单配置', NULL, 1, 1, '订单相关配置', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 2, 'category', 2, '2,21');
INSERT INTO `dictionaries` VALUES (23, 'payment_config', '支付配置', NULL, 3, 1, '支付相关配置', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 2, 'category', 2, '2,23');
INSERT INTO `dictionaries` VALUES (31, 'user_status', '用户状态', NULL, 1, 1, '用户状态配置', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 3, 'category', 2, '3,31');
INSERT INTO `dictionaries` VALUES (32, 'user_gender', '用户性别', NULL, 2, 1, '用户性别配置', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 3, 'category', 2, '3,32');
INSERT INTO `dictionaries` VALUES (33, 'user_role', '用户角色', NULL, 3, 1, '用户角色配置', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 3, 'category', 2, '3,33');
INSERT INTO `dictionaries` VALUES (111, 'sys_status', '启用', '1', 1, 1, '系统启用状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 11, 'item', 3, '1,11,111');
INSERT INTO `dictionaries` VALUES (112, 'sys_status', '禁用', '0', 2, 1, '系统禁用状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 11, 'item', 3, '1,11,112');
INSERT INTO `dictionaries` VALUES (113, 'sys_status', '维护中', '2', 3, 1, '系统维护状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 11, 'item', 3, '1,11,113');
INSERT INTO `dictionaries` VALUES (121, 'sys_type', '目录', 'directory', 1, 1, '目录类型', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 12, 'item', 3, '1,12,121');
INSERT INTO `dictionaries` VALUES (122, 'sys_type', '菜单', 'menu', 2, 1, '菜单类型', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 12, 'item', 3, '1,12,122');
INSERT INTO `dictionaries` VALUES (123, 'sys_type', '按钮', 'button', 3, 1, '按钮类型', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 12, 'item', 3, '1,12,123');
INSERT INTO `dictionaries` VALUES (131, 'sys_level', '低', 'low', 1, 1, '低等级', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 13, 'item', 3, '1,13,131');
INSERT INTO `dictionaries` VALUES (132, 'sys_level', '中', 'medium', 2, 1, '中等级', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 13, 'item', 3, '1,13,132');
INSERT INTO `dictionaries` VALUES (133, 'sys_level', '高', 'high', 3, 1, '高等级', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 13, 'item', 3, '1,13,133');
INSERT INTO `dictionaries` VALUES (134, 'sys_level', '紧急', 'urgent', 4, 1, '紧急等级', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 13, 'item', 3, '1,13,134');
INSERT INTO `dictionaries` VALUES (211, 'order_config', '待支付', 'pending', 1, 1, '订单待支付状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 21, 'item', 3, '2,21,211');
INSERT INTO `dictionaries` VALUES (212, 'order_config', '已支付', 'paid', 2, 1, '订单已支付状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 21, 'item', 3, '2,21,212');
INSERT INTO `dictionaries` VALUES (213, 'order_config', '已发货', 'shipped', 3, 1, '订单已发货状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 21, 'item', 3, '2,21,213');
INSERT INTO `dictionaries` VALUES (214, 'order_config', '已完成', 'completed', 4, 1, '订单已完成状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 21, 'item', 3, '2,21,214');
INSERT INTO `dictionaries` VALUES (215, 'order_config', '已取消', 'cancelled', 5, 1, '订单已取消状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 21, 'item', 3, '2,21,215');
INSERT INTO `dictionaries` VALUES (231, 'payment_config', '微信支付', 'wechat', 1, 1, '微信支付方式1', '2025-08-07 13:39:27', '2025-08-08 09:31:28', 23, 'item', 3, '2,23,231');
INSERT INTO `dictionaries` VALUES (232, 'payment_config', '支付宝', 'alipay', 2, 1, '支付宝支付方式', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 23, 'item', 3, '2,23,232');
INSERT INTO `dictionaries` VALUES (233, 'payment_config', '银行卡', 'bank', 3, 1, '银行卡支付方式', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 23, 'item', 3, '2,23,233');
INSERT INTO `dictionaries` VALUES (234, 'payment_config', '现金', 'cash', 4, 1, '现金支付方式', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 23, 'item', 3, '2,23,234');
INSERT INTO `dictionaries` VALUES (311, 'user_status', '正常', '1', 1, 1, '用户正常状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 31, 'item', 3, '3,31,311');
INSERT INTO `dictionaries` VALUES (312, 'user_status', '禁用', '0', 2, 1, '用户禁用状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 31, 'item', 3, '3,31,312');
INSERT INTO `dictionaries` VALUES (313, 'user_status', '锁定', '2', 3, 1, '用户锁定状态', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 31, 'item', 3, '3,31,313');
INSERT INTO `dictionaries` VALUES (321, 'user_gender', '男', '1', 1, 1, '男性', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 32, 'item', 3, '3,32,321');
INSERT INTO `dictionaries` VALUES (322, 'user_gender', '女', '0', 2, 1, '女性', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 32, 'item', 3, '3,32,322');
INSERT INTO `dictionaries` VALUES (323, 'user_gender', '未知', '2', 3, 1, '性别未知', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 32, 'item', 3, '3,32,323');
INSERT INTO `dictionaries` VALUES (331, 'user_role', '超级管理员', 'super_admin', 1, 1, '超级管理员角色', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 33, 'item', 3, '3,33,331');
INSERT INTO `dictionaries` VALUES (332, 'user_role', '管理员', 'admin', 2, 1, '管理员角色', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 33, 'item', 3, '3,33,332');
INSERT INTO `dictionaries` VALUES (333, 'user_role', '普通用户', 'user', 3, 1, '普通用户角色', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 33, 'item', 3, '3,33,333');
INSERT INTO `dictionaries` VALUES (334, 'user_role', '访客', 'guest', 4, 1, '访客角色', '2025-08-07 13:39:27', '2025-08-07 13:39:27', 33, 'item', 3, '3,33,334');

-- ----------------------------
-- Table structure for menus
-- ----------------------------
DROP TABLE IF EXISTS `menus`;
CREATE TABLE `menus`  (
                          `id` int NOT NULL AUTO_INCREMENT,
                          `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '菜单名称',
                          `path` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '路由路径',
                          `component` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '组件路径',
                          `icon` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '图标',
                          `title` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '菜单标题',
                          `type` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT 'menu' COMMENT '菜单类型：directory-目录，menu-菜单，button-按钮',
                          `permission` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '权限标识',
                          `parent_id` int NULL DEFAULT 0 COMMENT '父菜单ID',
                          `sort` int NULL DEFAULT 0 COMMENT '排序',
                          `status` tinyint NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
                          `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                          `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                          PRIMARY KEY (`id`) USING BTREE,
                          INDEX `idx_parent_id`(`parent_id` ASC) USING BTREE,
                          INDEX `idx_status`(`status` ASC) USING BTREE,
                          INDEX `idx_sort`(`sort` ASC) USING BTREE,
                          INDEX `idx_permission`(`permission` ASC) USING BTREE,
                          INDEX `idx_type`(`type` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 27 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '菜单表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of menus
-- ----------------------------
INSERT INTO `menus` VALUES (1, 'Dashboard', '/dashboard', 'dashboard/Dashboard', 'Odometer', '仪表盘', 'directory', NULL, 0, 1, 1, '2025-08-04 10:24:41', '2025-08-04 17:43:55');
INSERT INTO `menus` VALUES (2, 'System', '/system', 'Layout', 'Setting', '系统管理', 'directory', NULL, 0, 2, 1, '2025-08-04 10:24:41', '2025-08-04 17:43:59');
INSERT INTO `menus` VALUES (21, 'User', '/system/user', 'system/user/User', 'User', '用户管理', 'menu', NULL, 2, 1, 1, '2025-08-04 10:24:41', '2025-08-04 11:55:01');
INSERT INTO `menus` VALUES (22, 'Role', '/system/role', 'system/role/Role', 'UserFilled', '角色管理', 'menu', NULL, 2, 2, 1, '2025-08-04 10:24:41', '2025-08-04 11:55:01');
INSERT INTO `menus` VALUES (23, 'Menu', '/system/menu', 'system/menu/Menu', 'Menu', '菜单管理', 'menu', NULL, 2, 3, 1, '2025-08-04 10:24:41', '2025-08-04 11:55:01');
INSERT INTO `menus` VALUES (24, 'Dict', '/system/dict', 'system/dict/Dict', 'Collection', '字典管理', 'menu', NULL, 2, 4, 1, '2025-08-04 10:24:41', '2025-08-04 11:55:01');
INSERT INTO `menus` VALUES (25, 'test', '/test', 'test/test', '', '测试二级菜单新增', 'menu', '', 2, 0, 0, '2025-08-04 17:16:33', '2025-08-04 17:28:13');
INSERT INTO `menus` VALUES (26, '', '', '', '', '新增', 'button', 'system:menu:add', 23, 0, 1, '2025-08-05 13:55:47', '2025-08-05 13:55:47');

-- ----------------------------
-- Table structure for role_menus
-- ----------------------------
DROP TABLE IF EXISTS `role_menus`;
CREATE TABLE `role_menus`  (
                               `id` int NOT NULL AUTO_INCREMENT,
                               `role_id` int NOT NULL COMMENT '角色ID',
                               `menu_id` int NOT NULL COMMENT '菜单ID',
                               `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                               PRIMARY KEY (`id`) USING BTREE,
                               UNIQUE INDEX `uk_role_menu`(`role_id` ASC, `menu_id` ASC) USING BTREE,
                               INDEX `idx_role_id`(`role_id` ASC) USING BTREE,
                               INDEX `idx_menu_id`(`menu_id` ASC) USING BTREE,
                               CONSTRAINT `role_menus_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
                               CONSTRAINT `role_menus_ibfk_2` FOREIGN KEY (`menu_id`) REFERENCES `menus` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 36 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '角色菜单关联表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of role_menus
-- ----------------------------
INSERT INTO `role_menus` VALUES (26, 2, 1, '2025-08-06 15:43:16');
INSERT INTO `role_menus` VALUES (27, 2, 2, '2025-08-06 15:43:16');
INSERT INTO `role_menus` VALUES (28, 2, 21, '2025-08-06 15:43:16');
INSERT INTO `role_menus` VALUES (29, 1, 1, '2025-08-06 15:58:24');
INSERT INTO `role_menus` VALUES (30, 1, 2, '2025-08-06 15:58:24');
INSERT INTO `role_menus` VALUES (31, 1, 21, '2025-08-06 15:58:24');
INSERT INTO `role_menus` VALUES (32, 1, 22, '2025-08-06 15:58:24');
INSERT INTO `role_menus` VALUES (33, 1, 23, '2025-08-06 15:58:24');
INSERT INTO `role_menus` VALUES (34, 1, 26, '2025-08-06 15:58:24');
INSERT INTO `role_menus` VALUES (35, 1, 24, '2025-08-06 15:58:24');

-- ----------------------------
-- Table structure for roles
-- ----------------------------
DROP TABLE IF EXISTS `roles`;
CREATE TABLE `roles`  (
                          `id` int NOT NULL AUTO_INCREMENT,
                          `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色名称',
                          `code` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '角色编码',
                          `description` text CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL COMMENT '角色描述',
                          `status` tinyint NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
                          `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                          `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                          PRIMARY KEY (`id`) USING BTREE,
                          UNIQUE INDEX `code`(`code` ASC) USING BTREE,
                          INDEX `idx_code`(`code` ASC) USING BTREE,
                          INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 5 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '角色表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of roles
-- ----------------------------
INSERT INTO `roles` VALUES (1, '超级管理员', 'admin', '拥有系统所有权限', 1, '2025-08-04 10:24:41', '2025-08-04 10:24:41');
INSERT INTO `roles` VALUES (2, '普通用户', 'user', '普通用户权限', 1, '2025-08-04 10:24:41', '2025-08-04 10:24:41');

-- ----------------------------
-- Table structure for user_roles
-- ----------------------------
DROP TABLE IF EXISTS `user_roles`;
CREATE TABLE `user_roles`  (
                               `id` int NOT NULL AUTO_INCREMENT,
                               `user_id` int NOT NULL COMMENT '用户ID',
                               `role_id` int NOT NULL COMMENT '角色ID',
                               `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                               PRIMARY KEY (`id`) USING BTREE,
                               UNIQUE INDEX `uk_user_role`(`user_id` ASC, `role_id` ASC) USING BTREE,
                               INDEX `idx_user_id`(`user_id` ASC) USING BTREE,
                               INDEX `idx_role_id`(`role_id` ASC) USING BTREE,
                               CONSTRAINT `user_roles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT,
                               CONSTRAINT `user_roles_ibfk_2` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE ON UPDATE RESTRICT
) ENGINE = InnoDB AUTO_INCREMENT = 7 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户角色关联表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of user_roles
-- ----------------------------
INSERT INTO `user_roles` VALUES (1, 1, 1, '2025-08-04 10:24:41');
INSERT INTO `user_roles` VALUES (2, 2, 2, '2025-08-04 10:24:41');
INSERT INTO `user_roles` VALUES (3, 3, 2, '2025-08-04 10:24:41');
INSERT INTO `user_roles` VALUES (4, 4, 2, '2025-08-04 10:24:41');
INSERT INTO `user_roles` VALUES (5, 5, 2, '2025-08-04 10:24:41');
INSERT INTO `user_roles` VALUES (6, 7, 1, '2025-08-07 10:29:38');

-- ----------------------------
-- Table structure for users
-- ----------------------------
DROP TABLE IF EXISTS `users`;
CREATE TABLE `users`  (
                          `id` int NOT NULL AUTO_INCREMENT,
                          `username` varchar(50) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '用户名',
                          `password` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '密码',
                          `name` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NOT NULL COMMENT '真实姓名',
                          `email` varchar(100) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '邮箱',
                          `phone` varchar(20) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '手机号',
                          `avatar` varchar(255) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci NULL DEFAULT NULL COMMENT '头像URL',
                          `dept_id` int NULL DEFAULT NULL COMMENT '部门ID',
                          `status` tinyint NULL DEFAULT 1 COMMENT '状态：0-禁用，1-启用',
                          `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
                          `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
                          PRIMARY KEY (`id`) USING BTREE,
                          UNIQUE INDEX `username`(`username` ASC) USING BTREE,
                          INDEX `idx_username`(`username` ASC) USING BTREE,
                          INDEX `idx_dept_id`(`dept_id` ASC) USING BTREE,
                          INDEX `idx_status`(`status` ASC) USING BTREE
) ENGINE = InnoDB AUTO_INCREMENT = 8 CHARACTER SET = utf8mb4 COLLATE = utf8mb4_unicode_ci COMMENT = '用户表' ROW_FORMAT = Dynamic;

-- ----------------------------
-- Records of users
-- ----------------------------
INSERT INTO `users` VALUES (1, 'admin', '$2a$12$JLgVY2DC/vnhRKcHa/8Wu.eW0L0FlcsJftazOBWD3g73TMj7Dh1Oe', 'admin', 'admin@example.com', '13800138000', NULL, 1, 1, '2025-08-04 10:24:41', '2025-08-06 16:22:15');
INSERT INTO `users` VALUES (2, 'user', '$2a$12$JLgVY2DC/vnhRKcHa/8Wu.eW0L0FlcsJftazOBWD3g73TMj7Dh1Oe', '普通用户', 'user@example.com', '13800138001', NULL, 2, 1, '2025-08-04 10:24:41', '2025-08-04 11:31:54');
INSERT INTO `users` VALUES (3, 'zhangsan', '$2a$12$JLgVY2DC/vnhRKcHa/8Wu.eW0L0FlcsJftazOBWD3g73TMj7Dh1Oe', '张三', 'zhangsan@example.com', '13800138002', NULL, 4, 1, '2025-08-04 10:24:41', '2025-08-06 19:46:41');
INSERT INTO `users` VALUES (4, 'lisi', '$2a$12$JLgVY2DC/vnhRKcHa/8Wu.eW0L0FlcsJftazOBWD3g73TMj7Dh1Oe', '李四', 'lisi@example.com', '13800138003', NULL, 5, 1, '2025-08-04 10:24:41', '2025-08-06 19:46:46');
INSERT INTO `users` VALUES (5, 'wanngwu', '$2a$12$JLgVY2DC/vnhRKcHa/8Wu.eW0L0FlcsJftazOBWD3g73TMj7Dh1Oe', '王五', 'wangwu@example.com', '13800138004', NULL, 3, 1, '2025-08-04 10:24:41', '2025-08-06 19:46:55');
INSERT INTO `users` VALUES (6, 'testUser', '$2a$12$3fOuissdSuTlOYx/uUZwwOWqJyl1nmSkFv/vZQtKQHyrVQGq.9vqy', '测试角色', '2828@qq.com', '13666660000', NULL, 3, 0, '2025-08-06 20:16:39', '2025-08-06 20:30:43');
INSERT INTO `users` VALUES (7, 'ruchu', '$2a$12$bs9d8LA1iygE4y6G80p/s.vrZblYfbZa5n7sAx6GySd9EVz0opOuG', '如初', NULL, '13696510000', NULL, 4, 1, '2025-08-07 10:29:38', '2025-08-07 10:29:38');

-- ----------------------------
-- Table structure for queue_tickets
-- ----------------------------
DROP TABLE IF EXISTS `queue_tickets`;
CREATE TABLE `queue_tickets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `number` int NOT NULL COMMENT '排队号码',
  `status` enum('waiting','called','done','cancelled') NOT NULL DEFAULT 'waiting' COMMENT '状态',
  `openid` varchar(64) NULL DEFAULT NULL COMMENT '用户openid',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uk_number` (`number`),
  KEY `idx_status` (`status`),
  KEY `idx_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='取号队列表';

-- ----------------------------
-- Table structure for queue_admins
-- ----------------------------
DROP TABLE IF EXISTS `queue_admins`;
CREATE TABLE `queue_admins` (
  `id` int NOT NULL AUTO_INCREMENT,
  `openid` varchar(64) NOT NULL COMMENT '管理员openid',
  `created_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  PRIMARY KEY (`id`) USING BTREE,
  UNIQUE KEY `uk_openid` (`openid`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='队列管理员';

-- ----------------------------
-- Table structure for queue_state
-- ----------------------------
DROP TABLE IF EXISTS `queue_state`;
CREATE TABLE `queue_state` (
  `id` int NOT NULL AUTO_INCREMENT,
  `current_number` int NOT NULL DEFAULT 0 COMMENT '当前叫号',
  `updated_at` timestamp NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='队列状态表';

INSERT INTO `queue_state` (`id`, `current_number`) VALUES (1, 0);

SET FOREIGN_KEY_CHECKS = 1;
