<?php
// includes/api-endpoint.php
define('WP_DEBUG', true);
define('WP_DEBUG_LOG', true);

add_action('rest_api_init', function () {
    register_rest_route('cg/v1', '/create-post', array(
        'methods' => 'POST',
        'callback' => 'cg_create_post_callback',
        'permission_callback' => '__return_true', // Ajuste para produção!
    ));
});

function cg_create_post_callback($request) {
    $token = $request->get_header('authorization');
    $expected_token = 'WallaceOliveiraToken'; // Troque para o mesmo token do backend

    if (!$token || $token !== 'Bearer ' . $expected_token) {
        return new WP_REST_Response(['error' => 'Token inválido'], 401);
    }

    $data = $request->get_json_params();
    if (empty($data['title']) || empty($data['content'])) {
        return new WP_REST_Response(['error' => 'Payload incompleto'], 400);
    }

    $post_id = wp_insert_post([
        'post_title'   => sanitize_text_field($data['title']),
        'post_content' => wp_kses_post($data['content']),
        'post_status'  => 'publish',
    ]);

    if (is_wp_error($post_id)) {
        return new WP_REST_Response(['error' => 'Erro ao criar post'], 500);
    }

    if (!empty($data['tags']) && is_array($data['tags'])) {
        wp_set_post_tags($post_id, $data['tags']);
    }

    return new WP_REST_Response(['success' => true, 'post_id' => $post_id], 201);
}