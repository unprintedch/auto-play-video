<?php
/**
 * Plugin Name:       Auto Play Video
 * Description:       A smart video block that automatically plays when it enters the middle zone of the viewport and pauses when it leaves during scrolling.
 * Version:           0.1.0
 * Requires at least: 6.1
 * Requires PHP:      7.4
 * Author:            WordPress Telex
 * License:           GPLv2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       auto-play-video
 *
 * @package AutoPlayVideo
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Resolve an ACF media field value to a URL.
 *
 * @param mixed $value Raw ACF value.
 * @return string
 */
function auto_play_video_resolve_media_url( $value ): string {
	if ( empty( $value ) ) {
		return '';
	}

	if ( is_array( $value ) ) {
		if ( ! empty( $value['url'] ) && is_string( $value['url'] ) ) {
			return esc_url_raw( $value['url'] );
		}

		$attachment_id = 0;
		if ( ! empty( $value['ID'] ) ) {
			$attachment_id = (int) $value['ID'];
		} elseif ( ! empty( $value['id'] ) ) {
			$attachment_id = (int) $value['id'];
		}

		if ( $attachment_id > 0 ) {
			$url = wp_get_attachment_url( $attachment_id );
			return $url ? esc_url_raw( $url ) : '';
		}

		return '';
	}

	if ( is_numeric( $value ) ) {
		$url = wp_get_attachment_url( (int) $value );
		return $url ? esc_url_raw( $url ) : '';
	}

	if ( is_string( $value ) ) {
		return esc_url_raw( $value );
	}

	return '';
}

/**
 * Render callback for loop-only ACF block.
 *
 * @param array    $attributes Block attributes.
 * @param string   $content Saved block content.
 * @param mixed  $block Parsed block instance.
 * @return string
 */
function auto_play_video_render_loop_acf_block( array $attributes, string $content, $block ): string {
	$context = ( is_object( $block ) && isset( $block->context ) && is_array( $block->context ) ) ? $block->context : array();

	$post_id = ! empty( $context['postId'] ) ? (int) $context['postId'] : (int) get_the_ID();
	if ( $post_id <= 0 ) {
		return '';
	}

	$video_url = '';

	// Try ACF APIs first, then direct post meta fallback.
	if ( function_exists( 'get_field' ) ) {
		$field_candidates = array( 'featured-video', 'featured_video' );
		foreach ( $field_candidates as $field_name ) {
			$video_url = auto_play_video_resolve_media_url( get_field( $field_name, $post_id ) );
			if ( '' !== $video_url ) {
				break;
			}
		}
	}

	if ( '' === $video_url ) {
		$meta_candidates = array( 'featured-video', 'featured_video' );
		foreach ( $meta_candidates as $meta_key ) {
			$video_url = auto_play_video_resolve_media_url( get_post_meta( $post_id, $meta_key, true ) );
			if ( '' !== $video_url ) {
				break;
			}
		}
	}

	// Fallback 1 : image mise en avant si pas de vidéo.
	$fallback_image_url = '';
	if ( '' === $video_url ) {
		$thumbnail_id = get_post_thumbnail_id( $post_id );
		if ( $thumbnail_id ) {
			$fallback_image_url = wp_get_attachment_image_url( $thumbnail_id, 'full' ) ?: '';
		}
	}

	// Fallback 2 : fond noir — on continue même sans vidéo ni image.
	$show_controls = ! empty( $attributes['showControls'] );
	$loop_video    = ! empty( $attributes['loop'] );
	$cover         = ! empty( $attributes['cover'] );
	$play_on_hover = ! empty( $attributes['playOnHover'] );

	$viewport_zone = isset( $attributes['viewportZone'] ) ? (int) $attributes['viewportZone'] : 30;
	$viewport_zone = max( 0, min( 45, $viewport_zone ) );

	$overlay_color = isset( $attributes['overlayColor'] ) && is_string( $attributes['overlayColor'] ) ? sanitize_hex_color( $attributes['overlayColor'] ) : '';
	if ( empty( $overlay_color ) ) {
		$overlay_color = '#000000';
	}

	$overlay_opacity = isset( $attributes['overlayOpacity'] ) ? (int) $attributes['overlayOpacity'] : 50;
	$overlay_opacity = max( 0, min( 100, $overlay_opacity ) );

	// Reuse original block assets for front behavior and style.
	wp_enqueue_style( 'telex-auto-play-video-style' );
	wp_enqueue_script( 'telex-auto-play-video-view-script' );

	$wrapper_classes = '';
	$wrapper_style   = '';
	if ( $cover ) {
		$wrapper_classes = 'auto-play-video-block--cover';
		$wrapper_style   = 'height:100%;';
	}

	$wrapper_attributes = get_block_wrapper_attributes(
		array_filter( array(
			'class' => $wrapper_classes,
			'style' => $wrapper_style,
		) )
	);

	$image_classes     = 'auto-play-video__image-fallback' . ( $cover ? ' auto-play-video__image-fallback--cover' : '' );
	$video_classes     = 'auto-play-video__video' . ( $cover ? ' auto-play-video__video--cover' : '' );
	$container_classes = 'auto-play-video-container' . ( $cover ? ' auto-play-video-container--cover' : '' );

	ob_start();
	?>
	<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
		<div class="<?php echo esc_attr( $container_classes ); ?>">

			<?php if ( '' !== $video_url ) : ?>
				<video
					class="<?php echo esc_attr( $video_classes ); ?>"
					src="<?php echo esc_url( $video_url ); ?>"
					muted
					playsinline
					<?php echo $show_controls ? 'controls' : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					<?php echo $loop_video ? 'loop' : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
					data-auto-play-video="true"
					data-viewport-zone="<?php echo esc_attr( (string) $viewport_zone ); ?>"
					data-overlay-color="<?php echo esc_attr( $overlay_color ); ?>"
					data-overlay-opacity="<?php echo esc_attr( (string) $overlay_opacity ); ?>"
					data-play-on-hover="<?php echo esc_attr( $play_on_hover ? 'true' : 'false' ); ?>"
				></video>
			<?php elseif ( '' !== $fallback_image_url ) : ?>
				<img
					class="<?php echo esc_attr( $image_classes ); ?>"
					src="<?php echo esc_url( $fallback_image_url ); ?>"
					alt="<?php echo esc_attr( get_the_title( $post_id ) ); ?>"
					loading="lazy"
				/>
			<?php else : ?>
				<div class="auto-play-video__color-fallback"></div>
			<?php endif; ?>

			<div
				class="auto-play-video-overlay"
				style="background-color: <?php echo esc_attr( $overlay_color ); ?>; opacity: <?php echo esc_attr( (string) ( $overlay_opacity / 100 ) ); ?>;"
			></div>
			<div class="auto-play-video-content">
				<div class="auto-play-video-content__inner">
					<?php echo $content; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				</div>
			</div>
		</div>
	</div>
	<?php

	return (string) ob_get_clean();
}

/**
 * Registers the block using the metadata loaded from the `block.json` file.
 * Behind the scenes, it registers also all assets so they can be enqueued
 * through the block editor in the corresponding context.
 *
 * @see https://developer.wordpress.org/reference/functions/register_block_type/
 */
function auto_play_video_block_init() {
	register_block_type( __DIR__ . '/build/' );

	register_block_type(
		'telex/auto-play-video-loop',
		array(
			'api_version'     => 3,
			'title'           => __( 'Auto Play Video (Loop ACF)', 'auto-play-video' ),
			'description'     => __( 'Auto play video for Query Loop items using ACF field featured-video.', 'auto-play-video' ),
			'category'        => 'media',
			'icon'            => 'video-alt3',
			'render_callback' => 'auto_play_video_render_loop_acf_block',
			'uses_context'    => array( 'postId', 'queryId' ),
			'attributes'      => array(
				'showControls'  => array(
					'type'    => 'boolean',
					'default' => true,
				),
				'loop'          => array(
					'type'    => 'boolean',
					'default' => false,
				),
				'viewportZone'  => array(
					'type'    => 'number',
					'default' => 30,
				),
				'overlayColor'  => array(
					'type'    => 'string',
					'default' => '#000000',
				),
				'overlayOpacity' => array(
					'type'    => 'number',
					'default' => 50,
				),
				'cover'         => array(
					'type'    => 'boolean',
					'default' => false,
				),
				'playOnHover'   => array(
					'type'    => 'boolean',
					'default' => false,
				),
			),
			'supports'        => array(
				'html'    => false,
				'align'   => array( 'wide', 'full' ),
				'spacing' => array(
					'margin'  => true,
					'padding' => true,
				),
			),
			'editor_script'   => 'telex-auto-play-video-editor-script',
			'editor_style'    => 'telex-auto-play-video-editor-style',
			'style'           => array( 'telex-auto-play-video-style' ),
			'view_script'     => array( 'telex-auto-play-video-view-script' ),
		)
	);
}
add_action( 'init', 'auto_play_video_block_init' );
