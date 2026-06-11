-- phpMyAdmin SQL Dump
-- version 5.0.4
-- https://www.phpmyadmin.net/
--
-- 主机： localhost
-- 生成日期： 2026-06-11 19:18:24
-- 服务器版本： 8.0.36
-- PHP 版本： 7.4.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- 数据库： `qxue_xbjstd_cn`
--

-- --------------------------------------------------------

--
-- 表的结构 `announce`
--

CREATE TABLE `announce` (
  `id` int UNSIGNED NOT NULL COMMENT '公告ID',
  `title` varchar(200) NOT NULL COMMENT '公告标题',
  `content` text NOT NULL COMMENT '公告内容',
  `sort` int NOT NULL DEFAULT '0' COMMENT '排序值，越大越靠前',
  `status` tinyint NOT NULL DEFAULT '1' COMMENT '状态：1显示 0隐藏',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='公告表';

--
-- 转存表中的数据 `announce`
--

INSERT INTO `announce` (`id`, `title`, `content`, `sort`, `status`, `created_at`, `updated_at`) VALUES
(1, '系统升级公告', '平台将于今晚2:00-4:00进行升级维护', 100, 0, '2026-05-31 11:24:44', '2026-06-04 21:58:37'),
(2, '新接口上线', ' 接口逐步开放中，调用更稳定', 90, 1, '2026-05-31 11:24:44', '2026-05-31 11:24:44');

-- --------------------------------------------------------

--
-- 表的结构 `article_submit`
--

CREATE TABLE `article_submit` (
  `id` int UNSIGNED NOT NULL COMMENT '主键ID',
  `nickname` varchar(50) NOT NULL COMMENT '投稿昵称',
  `email` varchar(80) NOT NULL COMMENT '联系邮箱',
  `type` varchar(30) NOT NULL COMMENT '内容分类',
  `content` text NOT NULL COMMENT '投稿内容',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户投稿表';

--
-- 转存表中的数据 `article_submit`
--

INSERT INTO `article_submit` (`id`, `nickname`, `email`, `type`, `content`, `create_time`) VALUES
(2, '1', '13383027112@163.com', 'api', '1', '2026-05-31 02:36:31');

-- --------------------------------------------------------

--
-- 表的结构 `contact`
--

CREATE TABLE `contact` (
  `id` int UNSIGNED NOT NULL COMMENT '主键ID',
  `name` varchar(50) NOT NULL COMMENT '姓名',
  `phone` varchar(50) NOT NULL COMMENT '联系方式',
  `content` text NOT NULL COMMENT '留言内容',
  `create_time` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '提交时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户联系咨询表';

--
-- 转存表中的数据 `contact`
--

INSERT INTO `contact` (`id`, `name`, `phone`, `content`, `create_time`) VALUES
(2, '1', '1', '1', '2026-05-31 02:36:20'),
(3, '11', '11111', '111', '2026-05-31 11:17:14');

-- --------------------------------------------------------

--
-- 表的结构 `service_card`
--

CREATE TABLE `service_card` (
  `id` int UNSIGNED NOT NULL,
  `icon` varchar(50) NOT NULL,
  `title` varchar(100) NOT NULL,
  `description` text NOT NULL,
  `api_path` varchar(255) NOT NULL,
  `example_request` text COMMENT '调用示例代码',
  `example_response` text COMMENT '返回结果示例JSON'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- 转存表中的数据 `service_card`
--

INSERT INTO `service_card` (`id`, `icon`, `title`, `description`, `api_path`, `example_request`, `example_response`) VALUES
(2, '🕒', '服务器时间', '获取当前服务器时间戳、ISO时间、北京时间，无需认证，免费调用。', '/api/time', 'fetch(\'http://qxue.xbjstd.cn:3000/api/time\')\r\n  .then(res => res.json())\r\n  .then(data => {\r\n    if (data.code === 200) {\r\n      console.log(\'服务器时间:\', data.data.local);\r\n    }\r\n  });', '{\"code\":200,\"msg\":\"success\",\"data\":{\"timestamp\":1780199595477,\"iso\":\"2026-05-31T03:53:15.477Z\",\"local\":\"2026/5/31 11:53:15\",\"timezone\":\"Asia/Shanghai\"}}'),
(3, '1', '文本字数统计', '统计中文字符、英文字母、数字、标点等', '/api/text-stats', 'fetch(\'http://qxue.xbjstd.cn:3000/api/text-stats?text=你好123abc!\')', '{\"code\":200,\"msg\":\"success\",\"data\":{\"total\":9,\"chinese\":2,\"english\":3,\"numbers\":3,\"punctuation\":1,\"spaces\":0}}'),
(4, '1', '密码强度检测', '检测密码强度（弱/中/强）并给出建议', '/api/password-strength', 'fetch(\'http://qxue.xbjstd.cn:3000/api/password-strength?password=Abc123!@\')', '{\"code\":200,\"msg\":\"success\",\"data\":{\"password\":\"********\",\"strength\":\"强\",\"score\":6,\"suggestion\":\"密码强度很好，请继续保持\"}}'),
(5, '1', 'Base64 编解码', '将文本编码为 Base64 格式，或将 Base64 字符串解码还原为原始文本', '/api/base64', '调用示例（编码）	fetch(\'http://qxue.xbjstd.cn:3000/api/base64?action=encode&input=Hello%20World\')\r\n调用示例（解码）	fetch(\'http://qxue.xbjstd.cn:3000/api/base64?action=decode&input=SGVsbG8gV29ybGQ=\')', '返回参数示例（编码成功）	json<br>{<br> \"code\": 200,<br> \"msg\": \"success\",<br> \"data\": {<br> \"action\": \"encode\",<br> \"input\": \"Hello World\",<br> \"output\": \"SGVsbG8gV29ybGQ=\"<br> }<br>}\r\n返回参数示例（解码成功）	json<br>{<br> \"code\": 200,<br> \"msg\": \"success\",<br> \"data\": {<br> \"action\": \"decode\",<br> \"input\": \"SGVsbG8gV29ybGQ=\",<br> \"output\": \"Hello World\"<br> }<br>}\r\n错误返回示例	json<br>{<br> \"code\": 400,<br> \"msg\": \"请提供 action(encode/decode) 和 input 参数\"<br>}');

-- --------------------------------------------------------

--
-- 表的结构 `sign_record`
--

CREATE TABLE `sign_record` (
  `id` int NOT NULL,
  `user_id` int NOT NULL COMMENT '用户ID',
  `score` int NOT NULL COMMENT '本次签到积分',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- 转存表中的数据 `sign_record`
--

INSERT INTO `sign_record` (`id`, `user_id`, `score`, `created_at`) VALUES
(1, 1, 10, '2026-05-31 10:47:51'),
(2, 1, 12, '2026-06-01 16:17:13'),
(3, 1, 13, '2026-06-02 19:04:02'),
(4, 1, 7, '2026-06-03 16:52:49'),
(5, 1, 16, '2026-06-04 21:55:48'),
(6, 1, 15, '2026-06-05 17:26:49'),
(7, 10, 20, '2026-06-06 08:15:15'),
(8, 1, 3, '2026-06-07 18:04:35'),
(9, 1, 7, '2026-06-09 20:12:44'),
(10, 1, 14, '2026-06-11 18:48:01');

-- --------------------------------------------------------

--
-- 表的结构 `user`
--

CREATE TABLE `user` (
  `id` int NOT NULL COMMENT '用户ID',
  `username` varchar(50) NOT NULL COMMENT '用户名',
  `phone` varchar(20) NOT NULL COMMENT '手机号',
  `password` varchar(255) NOT NULL COMMENT '加密后的密码',
  `nickname` varchar(50) DEFAULT '' COMMENT '昵称',
  `email` varchar(100) DEFAULT '' COMMENT '邮箱',
  `avatar` varchar(255) DEFAULT '' COMMENT '头像地址',
  `role` enum('user','admin') DEFAULT 'user' COMMENT '用户角色',
  `status` tinyint(1) DEFAULT '1' COMMENT '状态：1正常 0禁用',
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP COMMENT '更新时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci COMMENT='用户表';

--
-- 转存表中的数据 `user`
--

INSERT INTO `user` (`id`, `username`, `phone`, `password`, `nickname`, `email`, `avatar`, `role`, `status`, `created_at`, `updated_at`) VALUES
(1, '3208068751', '13214372025', '1426cc016feb4057ea11b225bfd18667a57dd8b223ac2a71e11ae0fea36005d6', '倾雪', '3208068751@qq.com', NULL, 'admin', 1, '2026-05-31 00:00:32', '2026-05-31 12:07:51'),
(8, '12', '15720331913', '69ea8b1573c279e556b3e0bfcb546d3e7545bfe1ca940bbd2524a5c3045a506c', 'sy', '2128087879@qq.com', NULL, 'user', 1, '2026-05-31 18:49:58', '2026-05-31 18:49:58'),
(9, '123', '18888888888', '0ac104b8be49f43ffeebf8972df39c17b3c0a3833586669bc65cd2e99a0d9f09', '123', 'admin@gov.cn', NULL, 'user', 1, '2026-06-06 08:14:31', '2026-06-06 08:14:31'),
(10, '666666', '16666666666', '39abfd1959029c102862bf97b9c6c968de0aeb21014a3eafb17baa8826e4a8c3', '666666', '1@2.3', NULL, 'user', 1, '2026-06-06 08:15:05', '2026-06-06 08:15:05');

-- --------------------------------------------------------

--
-- 表的结构 `user_score`
--

CREATE TABLE `user_score` (
  `user_id` int NOT NULL COMMENT '用户ID，主键唯一',
  `total_score` int DEFAULT '0' COMMENT '累计总积分',
  `available_score` int DEFAULT '0' COMMENT '可用积分',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- 转存表中的数据 `user_score`
--

INSERT INTO `user_score` (`user_id`, `total_score`, `available_score`, `updated_at`) VALUES
(1, 497, 497, '2026-06-11 18:48:01'),
(10, 20, 20, '2026-06-06 08:15:15');

-- --------------------------------------------------------

--
-- 表的结构 `user_session`
--

CREATE TABLE `user_session` (
  `id` int NOT NULL,
  `user_id` int NOT NULL,
  `token` varchar(64) COLLATE utf8mb4_general_ci NOT NULL,
  `expires_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- 转存表中的数据 `user_session`
--

INSERT INTO `user_session` (`id`, `user_id`, `token`, `expires_at`) VALUES
(1, 1, '2461c3076618918b1e37ccdfc32804372d09c89424a0ecf0d1e75a89eadc9c70', '2026-05-31 05:09:02'),
(2, 1, '91f7903e2e1cca55d6f9d0177f56cb71d9ff99b0a3e426a216b65f92e3f4bfe1', '2026-05-31 12:47:50'),
(3, 1, '75dfd157951058de195d92ef960024f983c031cafc6857b70d8adcff2ddbf49f', '2026-05-31 13:41:33'),
(4, 1, '4cb37516b9b61d16873b4ffc709f5335ff8a7787c862769370f0edb551c26367', '2026-05-31 14:07:10'),
(5, 1, 'a22d31ed90a35ba0647420ea50d623812a4f6330eb5bf64ec731052b1e2d5097', '2026-05-31 14:08:20'),
(6, 1, '65055d2e93f2df9dadaa7175e93d50d02fbe57b5f50ddcee8e09b865c4c273a1', '2026-05-31 14:11:35'),
(7, 1, 'b8c8f559a695a311c039278d4ba61a24dd95f5bc0d3a708a7972760380a3a896', '2026-05-31 14:11:44'),
(8, 1, 'dbcf4fe2d9c218fc84ce64bac3bbe033381012624e534803686484e91ace03d1', '2026-05-31 20:21:33'),
(9, 1, '769074c2d3fb5fd94ece6e110013ae601796393a655fbac646b79ac102183bf6', '2026-05-31 20:42:05'),
(10, 8, '6c230e29d9ad26278adb5ec7a0b82e1da1e892a459ba6c7ae10d5f9682c7d6a2', '2026-05-31 20:50:10'),
(11, 1, 'df0705a37570fe81a4e43f892be9d995d2447d6e80ce41077eeea5368c24ef3f', '2026-05-31 21:00:03'),
(12, 1, '194acc6e7aad4b06a7c8d237d58459e8156f2044fd31b17f70e716cef51df387', '2026-06-01 00:47:19'),
(13, 1, 'dae4d84c7ee679e018467f100411bf99544b469da6a2490b6569e585b565865c', '2026-06-01 18:17:09'),
(14, 1, '7233525edbb1bb90ffecbbfedb4f2991e4c63bdf22aa812dccb2f1de7e7ce060', '2026-06-02 21:04:00'),
(15, 1, '31d42c633dcc671847f08d225d04bd5d51a561f76ca3e24f5c4809e4f6ebf044', '2026-06-02 21:04:25'),
(16, 1, '90924959f96c23868dc445ed766e8d8a291eeebe851aecf10eedfb763fde9d7a', '2026-06-03 18:52:47'),
(17, 1, '0e19b2cc7a9b379f8ed0c0af5030b0f12b5389fdaeef18704729aee36b5fc16b', '2026-06-04 23:51:15'),
(18, 1, 'bc3403728a93e4dad521029e270e28a25c15eb5ee34b3c0edadc3e20909877bb', '2026-06-04 23:55:33'),
(19, 1, 'fe314c98ac75d775e42966f875078d21ac5fae0f76d58427e2f2144ecdf13571', '2026-06-05 19:26:46'),
(20, 10, 'a8467b291cb21903ed83a82a39230fef45affb7707b641264849ec4ed556ae4a', '2026-06-06 10:15:10'),
(21, 1, '4275545e61b977c58200f51018ff1d447a8d6657de6c4bb93992bbb4a9554f4a', '2026-06-07 20:04:33'),
(22, 1, '766f88548786b098372166d465997daeb6eed1181c3c1202eb3ef85ef7ce9d03', '2026-06-09 22:12:43'),
(23, 1, 'be7d916ee9d92fe75afd6ff0cc091905fe337b3feb305b7b5d9d2109670014da', '2026-06-11 20:47:59');

--
-- 转储表的索引
--

--
-- 表的索引 `announce`
--
ALTER TABLE `announce`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_status_sort` (`status`,`sort`);

--
-- 表的索引 `article_submit`
--
ALTER TABLE `article_submit`
  ADD PRIMARY KEY (`id`);

--
-- 表的索引 `contact`
--
ALTER TABLE `contact`
  ADD PRIMARY KEY (`id`);

--
-- 表的索引 `service_card`
--
ALTER TABLE `service_card`
  ADD PRIMARY KEY (`id`);

--
-- 表的索引 `sign_record`
--
ALTER TABLE `sign_record`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_user_time` (`user_id`,`created_at`);

--
-- 表的索引 `user`
--
ALTER TABLE `user`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `phone` (`phone`);

--
-- 表的索引 `user_score`
--
ALTER TABLE `user_score`
  ADD PRIMARY KEY (`user_id`);

--
-- 表的索引 `user_session`
--
ALTER TABLE `user_session`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `token` (`token`),
  ADD KEY `idx_token` (`token`);

--
-- 在导出的表使用AUTO_INCREMENT
--

--
-- 使用表AUTO_INCREMENT `announce`
--
ALTER TABLE `announce`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '公告ID', AUTO_INCREMENT=4;

--
-- 使用表AUTO_INCREMENT `article_submit`
--
ALTER TABLE `article_submit`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID', AUTO_INCREMENT=3;

--
-- 使用表AUTO_INCREMENT `contact`
--
ALTER TABLE `contact`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT COMMENT '主键ID', AUTO_INCREMENT=4;

--
-- 使用表AUTO_INCREMENT `service_card`
--
ALTER TABLE `service_card`
  MODIFY `id` int UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- 使用表AUTO_INCREMENT `sign_record`
--
ALTER TABLE `sign_record`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=11;

--
-- 使用表AUTO_INCREMENT `user`
--
ALTER TABLE `user`
  MODIFY `id` int NOT NULL AUTO_INCREMENT COMMENT '用户ID', AUTO_INCREMENT=11;

--
-- 使用表AUTO_INCREMENT `user_session`
--
ALTER TABLE `user_session`
  MODIFY `id` int NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=24;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
