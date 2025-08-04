import React, { Component } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Image,
    TouchableOpacity,
    ScrollView,
    TextInput,
    KeyboardAvoidingView
} from 'react-native'
import Header from '../../component/header'
import util from '../../common/utils'
import Icon from 'react-native-vector-icons/Ionicons'
import Api from '../../api/api'
import Loading from '../../component/loading'
import ImagePicker from '../../component/imagePicker'
//意见反馈 界面
export default class feedback extends Component {
    constructor(props) {
        super(props)
        this.state = {
            message: '',
            isOpen: false,
            isLoading: false,
            imageList: []
        }
    }


    setLoading(val) {
        this.setState({ isLoading: val })
    }


    onPickImage(e) {
        this.setLoading(true)
        let { uri, fileName } = e
        let default_image = {
            uri: uri,
            type: "multipart/form-data",
            name: fileName
        }
        let datakey = []
        datakey['image_file_storageImage'] = default_image
        Api.uploadImage(datakey).then(res => {
            this.setLoading(false)
            if (res.status == 0) {
                let { imageList } = this.state
                let url = res.data.imageUrl
                imageList.push(url)
                this.setState({
                    imageList
                })
            }

        })
    }

    delImage(index) {
        let { imageList } = this.state
        imageList.splice(index, 1)
        this.setState({ imageList })
    }

    onSubmit(){
        let {message,imageList} = this.state
        if(!message){
            util.onToast('请输入详细描述')
            return false
        }
        let obj={
            content:message
        }
        this.setLoading(true)
        Api.feedback(obj).then(res=>{
            this.setLoading(false)
            util.onToast(res.msg)
            if(res.status==0){
                this.props.navigation.pop()
            }
        })
    }

    render() {
        let { imageList } = this.state
        return (
            <View style={{ flex: 1, backgroundColor: "#f7f7f7" }}>
                <Header navigation={this.props.navigation} initObj={{ title: '意见反馈' }} />
                <KeyboardAvoidingView
                    behavior={Platform.OS == "ios" ? "padding" : "height"}
                    style={{flex:1}}
                >
                    <ScrollView style={{ flex: 1, padding: 10 }}>
                        <View style={styles.input_view}>
                            <View style={{ paddingVertical: 15 }}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>详细描述</Text>
                            </View>
                            <View style={styles.input_area}>
                                <TextInput
                                    placeholder={'请输入详细问题信息'}
                                    placeholderTextColor={'#999999'}
                                    multiline
                                    style={styles.input_txt}
                                    underlineColorAndroid={'transparent'}
                                    onChangeText={(txt) => this.setState({ message: txt })}
                                />
                            </View>

                        </View>
                        <View style={styles.upload_view}>
                            <View style={{ paddingVertical: 15 }}>
                                <Text style={{ fontSize: 14, color: '#333333' }}>图片({imageList.length}/3)</Text>
                            </View>
                            <View style={styles.upload_list}>
                                {
                                    imageList.map((item, index) => {
                                        return (
                                            <View key={index} style={[styles.upload_item, { backgroundColor: 'transparent' }]}>
                                                <Image
                                                    source={{ uri: item }}
                                                    resizeMode={'cover'}
                                                    style={{ width: 60, height: 60, borderRadius: 5 }}
                                                />
                                                <TouchableOpacity onPress={() => this.delImage(index)} style={styles.close_icon}>
                                                    <Icon name='close-circle-outline' size={20} color="#F1B603" />
                                                </TouchableOpacity>
                                            </View>
                                        )
                                    })
                                }
                                {
                                    imageList.length < 3 ?
                                        <TouchableOpacity onPress={() => this.setState({ isOpen: true })} style={styles.upload_item}>
                                            <Icon name='add-outline' size={20} color={'#BBBBBB'} />
                                        </TouchableOpacity> : null
                                }
                            </View>
                        </View>
                    </ScrollView>
                    <View style={{ paddingVertical: 12, paddingHorizontal: 15, backgroundColor: "#fff" }}>
                        <TouchableOpacity onPress={()=>this.onSubmit()} style={styles.confirm_btn}>
                            <Text style={{ fontSize: 15, color: "#000000" }}>提交</Text>
                        </TouchableOpacity>
                    </View>
                    <ImagePicker
                        isOpen={this.state.isOpen}
                        onCancel={() => this.setState({ isOpen: false })}
                        onPickImage={(e) => this.onPickImage(e)}
                    />
                    {this.state.isLoading && <Loading />}
                </KeyboardAvoidingView>

            </View>
        )
    }
}
const styles = StyleSheet.create({
    input_view: {
        backgroundColor: "#fff",
        paddingHorizontal: 12,
        paddingBottom: 18,
        backgroundColor: "#fff",
        borderRadius: 7.5,
        marginBottom: 10
    },
    input_area: {
        backgroundColor: "#FAFAFA",
        padding: 10,
        borderRadius: 5,
    },
    input_txt: {
        height: 120,
        fontSize: 13,
        color: "#333",
        padding: 0,
        margin: 0,
        textAlignVertical: 'top'
    },
    upload_view: {
        backgroundColor: "#fff",
        borderRadius: 7.5,
        paddingHorizontal: 12,
        paddingBottom: 15
    },
    upload_list: {
        flexDirection: 'row'
    },
    upload_item: {
        width: 60,
        height: 60,
        backgroundColor: "#F2F4F7",
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 10,
        borderRadius: 5
    },
    confirm_btn: {
        height: 45,
        backgroundColor: "#F1B603",
        borderRadius: 7.5,
        alignItems: 'center',
        justifyContent: 'center'
    },
    close_icon: {
        position: 'absolute',
        top: -7.5,
        right: -7.5
    }
})
