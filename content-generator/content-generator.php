<?php
/*
Plugin Name: Content Generator
Description: Recebe posts via webhook e publica automaticamente.
Version: 1.0
Author: Wallace Oliveira
*/

if ( ! defined( 'ABSPATH' ) ) exit; // Segurança: impede acesso direto

// Inclui o endpoint customizado
require_once plugin_dir_path( __FILE__ ) . 'includes/api-endpoint.php';
error_log('Plugin carregado');