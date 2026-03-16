
/**
 * React hook that is used to mark the block wrapper element.
 * It provides all the necessary props like the class name.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/packages/packages-block-editor/#useblockprops
 */
import { useBlockProps, InnerBlocks } from '@wordpress/block-editor';

/**
 * The save function defines the way in which the different attributes should
 * be combined into the final markup, which is then serialized by the block
 * editor into `post_content`.
 *
 * @see https://developer.wordpress.org/block-editor/reference-guides/block-api/block-edit-save/#save
 *
 * @return {Element} Element to render.
 */
export default function save( { attributes } ) {
	const { videoUrl, showControls, loop, viewportZone, overlayColor, overlayOpacity, cover, playOnHover } = attributes;
	const blockProps = useBlockProps.save();

	if ( ! videoUrl ) {
		return null;
	}

	const blockClassName = cover
		? `${ blockProps.className || '' } auto-play-video-block--cover`.trim()
		: blockProps.className;

	const blockStyle = cover
		? { ...blockProps.style, height: '100%' }
		: blockProps.style;

	return (
		<div { ...blockProps } className={ blockClassName } style={ blockStyle }>
			<div className={ `auto-play-video-container ${ cover ? 'auto-play-video-container--cover' : '' }` }>
				<video
					className={ `auto-play-video__video ${ cover ? 'auto-play-video__video--cover' : '' }` }
					src={ videoUrl }
					muted
					playsInline
					controls={ showControls }
					loop={ loop }
					data-auto-play-video="true"
					data-viewport-zone={ viewportZone }
					data-overlay-color={ overlayColor }
					data-overlay-opacity={ overlayOpacity }
					data-play-on-hover={ playOnHover ? 'true' : 'false' }
				/>
				<div
					className="auto-play-video-overlay"
					style={{
						backgroundColor: overlayColor,
						opacity: overlayOpacity / 100,
					}}
				></div>
				<div className="auto-play-video-content">
					<div className="auto-play-video-content__inner">
						<InnerBlocks.Content />
					</div>
				</div>
			</div>
		</div>
	);
}
