import { __ } from '@wordpress/i18n';
import { useBlockProps, InspectorControls, ColorPalette, InnerBlocks } from '@wordpress/block-editor';
import { PanelBody, ToggleControl, RangeControl, Notice } from '@wordpress/components';

export default function LoopEdit( { attributes, setAttributes, context } ) {
	const { showControls, loop, viewportZone, overlayColor, overlayOpacity, cover, playOnHover } = attributes;
	const blockProps = useBlockProps();
	const isInQueryLoop = typeof context?.queryId !== 'undefined';
	const overlayTemplate = [
		[ 'core/heading', { level: 2, placeholder: __( 'Add heading...', 'auto-play-video' ) } ],
		[ 'core/paragraph', { placeholder: __( 'Add text...', 'auto-play-video' ) } ],
	];

	return (
		<>
			<InspectorControls>
				<PanelBody title={ __( 'Video Settings', 'auto-play-video' ) }>
					<ToggleControl
						label={ __( 'Show Controls', 'auto-play-video' ) }
						checked={ showControls }
						onChange={ ( value ) => setAttributes( { showControls: value } ) }
						help={ __( 'Display video playback controls', 'auto-play-video' ) }
					/>
					<ToggleControl
						label={ __( 'Loop Video', 'auto-play-video' ) }
						checked={ loop }
						onChange={ ( value ) => setAttributes( { loop: value } ) }
						help={ __( 'Video will restart when it reaches the end', 'auto-play-video' ) }
					/>
					<ToggleControl
						label={ __( 'Cover Mode', 'auto-play-video' ) }
						checked={ cover }
						onChange={ ( value ) => setAttributes( { cover: value } ) }
						help={ __( 'Video fills the container completely while maintaining aspect ratio', 'auto-play-video' ) }
					/>
					<ToggleControl
						label={ __( 'Play On Hover', 'auto-play-video' ) }
						checked={ playOnHover }
						onChange={ ( value ) => setAttributes( { playOnHover: value } ) }
						help={ __( 'When enabled, video plays on mouse hover instead of viewport auto-play.', 'auto-play-video' ) }
					/>
				</PanelBody>
				<PanelBody title={ __( 'Viewport Detection', 'auto-play-video' ) } initialOpen={ false }>
					<RangeControl
						label={ __( 'Entry/Exit Zone', 'auto-play-video' ) }
						value={ viewportZone }
						onChange={ ( value ) => setAttributes( { viewportZone: value } ) }
						min={ 0 }
						max={ 45 }
						step={ 5 }
					/>
				</PanelBody>
				<PanelBody title={ __( 'Overlay Settings', 'auto-play-video' ) } initialOpen={ false }>
					<ColorPalette
						value={ overlayColor }
						onChange={ ( value ) => setAttributes( { overlayColor: value || '#000000' } ) }
					/>
					<RangeControl
						label={ __( 'Overlay Opacity', 'auto-play-video' ) }
						value={ overlayOpacity }
						onChange={ ( value ) => setAttributes( { overlayOpacity: value } ) }
						min={ 0 }
						max={ 100 }
						step={ 5 }
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<Notice status={ isInQueryLoop ? 'info' : 'warning' } isDismissible={ false }>
					{ isInQueryLoop
						? __( 'Loop ACF mode is active. Frontend output uses featured-video from the current loop post.', 'auto-play-video' )
						: __( 'This block is intended for Query Loop items and reads ACF field featured-video from each post.', 'auto-play-video' ) }
				</Notice>
				<div className={ `auto-play-video-container ${ cover ? 'auto-play-video-container--cover' : '' }` }>
					<div className="auto-play-video-loop-preview"></div>
					<div
						className="auto-play-video-overlay"
						style={ {
							backgroundColor: overlayColor,
							opacity: overlayOpacity / 100,
						} }
					></div>
					<div className="auto-play-video-content">
						<div className="auto-play-video-content__inner">
							<InnerBlocks
								template={ overlayTemplate }
								templateLock={ false }
								renderAppender={ InnerBlocks.ButtonBlockAppender }
							/>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
