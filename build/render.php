<?php
/**
 * Server-side rendering for the Auto Play Video block.
 *
 * @package AutoPlayVideo
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$video_url = '';

$resolve_media_url = static function ( $value ): string {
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
};

$context_post_id = 0;
if ( isset( $block ) && isset( $block->context ) && ! empty( $block->context['postId'] ) ) {
	$context_post_id = (int) $block->context['postId'];
}

if ( $context_post_id <= 0 ) {
	$context_post_id = (int) get_the_ID();
}

if ( $context_post_id > 0 && function_exists( 'get_field' ) ) {
	$acf_value = get_field( 'featured-video', $context_post_id );
	$video_url = $resolve_media_url( $acf_value );
}

if ( empty( $video_url ) && ! empty( $attributes['videoUrl'] ) && is_string( $attributes['videoUrl'] ) ) {
	$video_url = esc_url_raw( $attributes['videoUrl'] );
}

// Fallback 1 : image mise en avant si pas de vidéo.
$fallback_image_url = '';
if ( empty( $video_url ) ) {
	$thumbnail_id = get_post_thumbnail_id( $context_post_id > 0 ? $context_post_id : null );
	if ( $thumbnail_id ) {
		$fallback_image_url = wp_get_attachment_image_url( $thumbnail_id, 'full' ) ?: '';
	}
}

// Fallback 2 : fond noir — on continue même sans vidéo ni image.
$show_controls = ! empty( $attributes['showControls'] );
$loop          = ! empty( $attributes['loop'] );
$cover         = ! empty( $attributes['cover'] );

$viewport_zone = isset( $attributes['viewportZone'] ) ? (int) $attributes['viewportZone'] : 30;
if ( $viewport_zone < 0 ) {
	$viewport_zone = 0;
} elseif ( $viewport_zone > 45 ) {
	$viewport_zone = 45;
}

$overlay_color = isset( $attributes['overlayColor'] ) && is_string( $attributes['overlayColor'] ) ? sanitize_hex_color( $attributes['overlayColor'] ) : '';
if ( empty( $overlay_color ) ) {
	$overlay_color = '#000000';
}

$overlay_opacity = isset( $attributes['overlayOpacity'] ) ? (int) $attributes['overlayOpacity'] : 50;
if ( $overlay_opacity < 0 ) {
	$overlay_opacity = 0;
} elseif ( $overlay_opacity > 100 ) {
	$overlay_opacity = 100;
}

$wrapper_options = array();
if ( $cover ) {
	$wrapper_options['class'] = 'auto-play-video-block--cover';
	$wrapper_options['style'] = 'height:100%;';
}

$wrapper_attributes = get_block_wrapper_attributes( $wrapper_options );
$image_classes      = 'auto-play-video__image-fallback' . ( $cover ? ' auto-play-video__image-fallback--cover' : '' );
$video_classes      = 'auto-play-video__video' . ( $cover ? ' auto-play-video__video--cover' : '' );
$container_classes  = 'auto-play-video-container' . ( $cover ? ' auto-play-video-container--cover' : '' );

ob_start();
?>
<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
	<div class="<?php echo esc_attr( $container_classes ); ?>">

		<?php if ( ! empty( $video_url ) ) : ?>
			<video
				class="<?php echo esc_attr( $video_classes ); ?>"
				src="<?php echo esc_url( $video_url ); ?>"
				muted
				playsinline
				<?php echo $show_controls ? 'controls' : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				<?php echo $loop ? 'loop' : ''; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>
				data-auto-play-video="true"
				data-viewport-zone="<?php echo esc_attr( (string) $viewport_zone ); ?>"
				data-overlay-color="<?php echo esc_attr( $overlay_color ); ?>"
				data-overlay-opacity="<?php echo esc_attr( (string) $overlay_opacity ); ?>"
			></video>
		<?php elseif ( ! empty( $fallback_image_url ) ) : ?>
			<img
				class="<?php echo esc_attr( $image_classes ); ?>"
				src="<?php echo esc_url( $fallback_image_url ); ?>"
				alt="<?php echo esc_attr( get_the_title( $context_post_id > 0 ? $context_post_id : null ) ); ?>"
				loading="lazy"
			/>
		<?php else : ?>
			<div class="auto-play-video__color-fallback"></div>
		<?php endif; ?>

		<div
			class="auto-play-video-overlay"
			style="background-color: <?php echo esc_attr( $overlay_color ); ?>; opacity: <?php echo esc_attr( (string) ( $overlay_opacity / 100 ) ); ?>;"
		></div>
	</div>
</div>
<?php
return ob_get_clean();
